import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { AssetTypeIcon } from "@/components/inventory/AssetTypeIcon"
import { BackToInventory, InventoryItemStatus } from "@/components/inventory/InventoryItemStatus"
import { mdxComponents } from "@/components/mdx"
import { AssetActions } from "@/components/mdx/AssetActions"
import { getRegistry } from "@/lib/content/registry"
import { getInventoryCatalog, toEntry } from "@/lib/inventory/catalog"
import { mdxOptions } from "@/lib/content/mdx-options"

export function generateStaticParams() {
  return getInventoryCatalog(getRegistry()).map((item) => ({ lesson: item.lessonId }))
}

function findItem(lessonId: string) {
  return getInventoryCatalog(getRegistry()).find((item) => item.lessonId === lessonId)
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }) {
  const item = findItem((await params).lesson)
  if (!item) return {}
  return {
    title: `${item.title} — Inventory — Learn It`,
    description: `${item.typeLabel} from the lesson “${item.lessonTitle}”, ready to copy or download.`,
  }
}

export default async function InventoryItemPage({ params }: { params: Promise<{ lesson: string }> }) {
  const item = findItem((await params).lesson)
  if (!item) notFound()

  return (
    <main className="lesson inventory-item" id="content">
      <article className="lesson-body">
        <BackToInventory />

        <header className="lesson-head inventory-item-head">
          <h1 className="lesson-title">{item.title}</h1>
          <p className="lesson-meta">
            <span className="inventory-type">
              <AssetTypeIcon type={item.type} size={16} />
              {item.typeLabel}
            </span>
            <span className="meta-dot" aria-hidden="true" />
            <span>
              From <Link href={item.lessonHref}>{item.lessonTitle}</Link>
            </span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{item.worldName}</span>
          </p>
          <InventoryItemStatus entry={toEntry(item)} lessonHref={item.lessonHref} />
        </header>

        <section className="asset" aria-label={item.title}>
          <header className="asset-head">
            <span className="asset-icon" aria-hidden="true">
              <AssetTypeIcon type={item.type} size={18} />
            </span>
            <span className="asset-label">{item.typeLabel}</span>
            <span className="asset-take">{item.filename}</span>
            <AssetActions source={item.markdown} filename={item.filename} />
          </header>
          <div className="asset-body prose">
            <MDXRemote source={item.body} components={mdxComponents} options={mdxOptions} />
          </div>
        </section>

        <p className="inventory-muted inventory-footnote">
          Copy and Download give you the same Markdown, with a header naming the source lesson. Customize it in your
          own project; the site cannot see or update copies saved there.
        </p>
      </article>
    </main>
  )
}
