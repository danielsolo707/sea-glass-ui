import type { APIRoute } from 'astro'
import skill from '../content/SKILL.md?raw'

export const GET: APIRoute = () =>
  new Response(skill, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': 'inline; filename="SKILL.md"',
    },
  })
