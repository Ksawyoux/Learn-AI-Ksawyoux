import { afterEach, describe, expect, it, vi } from "vitest"
import pet from "@/api/pet"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe("Vercel pet endpoint", () => {
  it("accepts the existing GEMENI_API_KEY secret spelling", async () => {
    vi.stubEnv("GEMINI_API_KEY", "")
    vi.stubEnv("GEMENI_API_KEY", "test-secret")
    const fetcher = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response(JSON.stringify({
        status: "completed",
        steps: [
          { type: "model_output", content: [{ type: "text", text: "A plain answer." }] },
        ],
      })),
    )
    vi.stubGlobal("fetch", fetcher)

    const request = new Request("https://learn.test/api/pet", {
      method: "POST",
      headers: {
        Origin: "https://learn.test",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question: "Explain this." }),
    })

    const response = await pet.fetch(request)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ reply: "A plain answer." })
    expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({
      "x-goog-api-key": "test-secret",
    })
  })
})
