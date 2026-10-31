import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

const testsDir = path.dirname(fileURLToPath(import.meta.url))
const appDir = path.resolve(testsDir, "../../app")
// Comments are stripped so a commented-out import does not count as loaded.
const globalsCss = readFileSync(path.join(appDir, "globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const imported = new Set(
  [...globalsCss.matchAll(/@import\s+["']\.\/([^"']+\.css)["']/g)].map((match) => match[1]),
)
const stylesheetNames = readdirSync(appDir).filter(
  (name) => name.endsWith(".css") && !name.endsWith(".module.css") && name !== "globals.css",
)

describe("global stylesheet imports", () => {
  it("imports every app stylesheet", () => {
    const missing = stylesheetNames.filter((name) => !imported.has(name))

    expect(missing).toEqual([])
  })
})
