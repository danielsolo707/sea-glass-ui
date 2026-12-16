import type { APIRoute } from 'astro'
import { SEARCH_ITEMS } from '../data/search'

export const GET: APIRoute = () =>
  new Response(JSON.stringify(SEARCH_ITEMS, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
