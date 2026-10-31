import { handlePetChat } from "../../worker/pet"

/** Netlify serves the same pet endpoint for deploy previews of this static site. */
export default function pet(request: Request, context: { ip: string }): Promise<Response> {
  return handlePetChat(
    request,
    {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GEMENI_API_KEY,
    },
    fetch,
    context.ip,
  )
}

export const config = {
  path: "/api/pet",
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["domain", "ip"],
    windowSize: 60,
    windowLimit: 12,
  },
}
