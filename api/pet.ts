import { handlePetChat } from "../worker/pet.js"

/** Vercel serves this function at /api/pet alongside the static Next export. */
export default {
  fetch(request: Request): Promise<Response> {
    const clientIp = request.headers
      .get("x-vercel-forwarded-for")
      ?.split(",", 1)[0]
      ?.trim()

    return handlePetChat(
      request,
      {
        GEMINI_API_KEY:
          process.env.GEMINI_API_KEY || process.env.GEMENI_API_KEY,
      },
      fetch,
      clientIp,
    )
  },
}
