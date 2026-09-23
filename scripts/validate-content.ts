import { join } from "node:path"
import { buildRegistry, ContentValidationError } from "../lib/content/registry"
import { buildInventoryCatalog } from "../lib/inventory/catalog"

function main(): void {
  try {
    const registry = buildRegistry(join(process.cwd(), "content"))
    const { items, issues } = buildInventoryCatalog(registry)
    if (issues.length > 0) throw new ContentValidationError(issues)
    const lessons = Object.keys(registry.lessons).length
    const patterns = Object.keys(registry.patterns).length
    console.log(
      `Content OK — ${lessons} lesson(s), ${patterns} pattern(s), ${items.length} inventory asset(s).`,
    )
  } catch (error) {
    if (error instanceof ContentValidationError) {
      console.error(error.message)
      process.exit(1)
    }
    throw error
  }
}

main()
