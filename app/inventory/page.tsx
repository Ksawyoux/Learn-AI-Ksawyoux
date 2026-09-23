import Link from "next/link"
import { InventoryCollection } from "@/components/inventory/InventoryCollection"
import { getRegistry } from "@/lib/content/registry"
import { getInventoryCatalog, toEntry } from "@/lib/inventory/catalog"
import type { InventoryCard } from "@/lib/inventory/view"

export const metadata = {
  title: "Inventory — Learn It",
  description:
    "The templates, configs, checklists, and frameworks you have collected from explored lessons, ready to copy or download.",
}

export default function InventoryPage() {
  const cards: InventoryCard[] = getInventoryCatalog(getRegistry()).map((item) => ({
    ...toEntry(item),
    lessonHref: item.lessonHref,
    pathLabel: item.pathLabel,
    worldName: item.worldName,
    order: item.order,
  }))

  return (
    <main className="curriculum inventory-page" id="content">
      <header className="curriculum-head">
        <h1 className="curriculum-title">Inventory</h1>
        <p className="section-lede">
          Every lesson you mark as explored adds its reusable asset here automatically. Find the template,
          config, or checklist you need, then copy or download it into your own project. Installable plugins
          and skills live in <Link href="/patterns">the toolkit</Link>.
        </p>
      </header>

      <InventoryCollection cards={cards} />
    </main>
  )
}
