import type { APIRoute } from 'astro'
import { DOCS } from '../../data/docs'
import type { DocPage } from '../../data/docs'
import { docToMarkdown } from '../../lib/markdown'

export function getStaticPaths() {
  return DOCS.map((doc) => ({ params: { slug: doc.slug }, props: { doc } }))
}

export const GET: APIRoute = ({ props }) => {
  const doc = (props as { doc: DocPage }).doc
  return new Response(docToMarkdown(doc), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `inline; filename="${doc.slug}.md"`,
    },
  })
}
