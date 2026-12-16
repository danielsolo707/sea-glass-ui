import type { APIRoute } from 'astro'
import { COMPONENTS } from '../../data/components'
import type { ComponentDoc } from '../../data/components'
import { componentToMarkdown } from '../../lib/markdown'

export function getStaticPaths() {
  return COMPONENTS.map((component) => ({ params: { slug: component.slug }, props: { component } }))
}

export const GET: APIRoute = ({ props }) => {
  const component = (props as { component: ComponentDoc }).component
  return new Response(componentToMarkdown(component), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `inline; filename="${component.slug}.md"`,
    },
  })
}
