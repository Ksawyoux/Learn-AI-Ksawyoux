import { join } from "node:path"
import { buildRegistry, ContentValidationError } from "../lib/content/registry"

function main(): void {
  try {
    const registry = buildRegistry(join(process.cwd(), "content"))
    const lessons = Object.keys(registry.lessons).length
    const patterns = Object.keys(registry.patterns).length
    console.log(`Content OK — ${lessons} lesson(s), ${patterns} pattern(s).`)
  } catch (error) {
    if (error instanceof ContentValidationError) {
      console.error(error.message)
      process.exit(1)
    }
    throw error
  }
}

main()
