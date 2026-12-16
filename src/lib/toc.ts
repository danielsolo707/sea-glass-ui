import type { Block } from '../data/docs'
import { slugify } from './inline'

export type TocEntry = { id: string; text: string; depth: 2 | 3 }

/** Same ids the renderer uses, in the same order. */
export function tocFromBlocks(blocks: Block[]): TocEntry[] {
  const seen = new Map<string, number>()

  return blocks.flatMap((block) => {
    if (block.t !== 'h2' && block.t !== 'h3') return []
    const base = block.id ?? slugify(block.text)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return [{ id: count === 0 ? base : `${base}-${count + 1}`, text: block.text, depth: block.t === 'h2' ? 2 : 3 }]
  })
}

export function headingId(block: Extract<Block, { t: 'h2' | 'h3' }>, index: number, blocks: Block[]): string {
  if (block.id) return block.id
  const base = slugify(block.text)
  let count = 0
  for (let i = 0; i < index; i += 1) {
    const other = blocks[i]
    if ((other.t === 'h2' || other.t === 'h3') && (other.id ?? slugify(other.text)) === base) count += 1
  }
  return count === 0 ? base : `${base}-${count + 1}`
}
