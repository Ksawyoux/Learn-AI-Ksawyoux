import { join } from "node:path"
import { buildRegistry, ContentValidationError } from "../lib/content/registry"
import { buildInventoryCatalog } from "../lib/inventory/catalog"
import { MISSIONS } from "../lib/missions/catalog"
import { validateMissions } from "../lib/missions/validate"

function main(): void {
  try {
    const registry = buildRegistry(join(process.cwd(), "content"))
    const { items, issues } = buildInventoryCatalog(registry)
    if (issues.length > 0) throw new ContentValidationError(issues)
    const lessons = Object.keys(registry.lessons).length
    const patterns = Object.keys(registry.patterns).length
    console.log(
      `Content OK — ${lessons} lesson(s), ${patterns} pattern(s), ${items.length} inventory asset(s).`,
    const missionIssues = validateMissions(MISSIONS, registry)
    if (missionIssues.length > 0) throw new ContentValidationError(missionIssues)
    console.log(
      `Content OK — ${lessons} lesson(s), ${patterns} pattern(s), ${MISSIONS.length} mission(s).`,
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
