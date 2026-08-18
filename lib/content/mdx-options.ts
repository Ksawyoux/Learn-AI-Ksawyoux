import remarkGfm from "remark-gfm"

/**
 * Shared MDX compile options.
 *
 * remark-gfm is load-bearing, not a nicety: without it a markdown table is not
 * parsed at all and renders as a paragraph of literal pipe characters. Seven
 * lessons use tables, and `.prose table` in globals.css styled something that
 * never reached the page until this was added.
 *
 * Anything that renders lesson or pattern bodies must use these options, or
 * the same content will render differently in two places.
 *
 * Deliberately un-annotated and not `as const`: the compiler wants a mutable
 * `Pluggable[]`, which a plain object literal infers and a readonly tuple
 * fails to satisfy. `next-mdx-remote` does not export its options type from a
 * public subpath.
 */
export const mdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
  },
}
