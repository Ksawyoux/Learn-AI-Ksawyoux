import { describe, expect, it, vi } from "vitest"
import { handlePetChat } from "@/worker/pet"

function request(body: unknown, ip = "203.0.113.10", origin = "https://learn.test") {
  return new Request("https://learn.test/api/pet", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      "CF-Connecting-IP": ip,
    },
    body: JSON.stringify(body),
  })
}

const answer = () => new Response(JSON.stringify({
  status: "completed",
  steps: [{ type: "model_output", content: [{ type: "text", text: "It means the agent can use tools." }] }],
}), { status: 200 })

describe("pet chat Worker", () => {
  it("sends selected course text to Gemini without exposing the key in its response", async () => {
    const fetcher = vi.fn(async () => answer()) as unknown as typeof fetch
    const response = await handlePetChat(request({
      question: "Explain this selected text in simple terms.",
      selection: "The agent can call a tool.",
      pageTitle: "Tools — Learn It",
      robotName: "Bolt",
      history: [],
    }), { GEMINI_API_KEY: "test-secret" }, fetcher)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ reply: "It means the agent can use tools." })
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    const [url, options] = vi.mocked(fetcher).mock.calls[0]
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions")
    expect((options?.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-secret")
    const body = JSON.parse(String(options?.body))
    expect(body.model).toBe("gemini-3.5-flash-lite")
    expect(body.store).toBe(false)
    expect(body.input).toContain("The agent can call a tool.")
  })

  it("rejects cross-origin and malformed requests before calling Gemini", async () => {
    const fetcher = vi.fn(async () => answer()) as unknown as typeof fetch
    const wrongOrigin = await handlePetChat(
      request({ question: "Hi" }, "203.0.113.11", "https://other.test"),
      { GEMINI_API_KEY: "test-secret" }, fetcher,
    )
    const badInput = await handlePetChat(
      request({ question: "" }, "203.0.113.12"),
      { GEMINI_API_KEY: "test-secret" }, fetcher,
    )
    expect(wrongOrigin.status).toBe(403)
    expect(badInput.status).toBe(400)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it("reports a missing secret without contacting Gemini", async () => {
    const fetcher = vi.fn(async () => answer()) as unknown as typeof fetch
    const response = await handlePetChat(request({ question: "Hi" }, "203.0.113.13"), {}, fetcher)
    expect(response.status).toBe(503)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it("limits repeated requests from the same visitor", async () => {
    const fetcher = vi.fn(async () => answer()) as unknown as typeof fetch
    for (let index = 0; index < 12; index += 1) {
      const response = await handlePetChat(
        request({ question: "Explain this." }, "203.0.113.14"),
        { GEMINI_API_KEY: "test-secret" }, fetcher,
      )
      expect(response.status).toBe(200)
    }
    const blocked = await handlePetChat(
      request({ question: "Again" }, "203.0.113.14"),
      { GEMINI_API_KEY: "test-secret" }, fetcher,
    )
    expect(blocked.status).toBe(429)
    expect(fetcher).toHaveBeenCalledTimes(12)
  })
})
