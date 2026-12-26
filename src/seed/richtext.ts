/**
 * Builds a minimal Lexical rich-text document from simple text blocks:
 *   "## Heading"   → h2
 *   "### Heading"  → h3
 *   "- item"       → bullet list (consecutive items are grouped)
 *   anything else  → paragraph
 */
type LexicalNode = { type: string; version: number; [k: string]: unknown }

function text(value: string): LexicalNode {
  return { type: 'text', text: value, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }
}

const base = { format: '', indent: 0, version: 1, direction: 'ltr' }

export function richText(blocks: string[]) {
  const children: LexicalNode[] = []
  let list: LexicalNode[] | null = null

  for (const block of blocks) {
    if (block.startsWith('- ')) {
      if (!list) {
        list = []
        children.push({ ...base, type: 'list', listType: 'bullet', tag: 'ul', start: 1, children: list })
      }
      list.push({ ...base, type: 'listitem', value: list.length + 1, children: [text(block.slice(2))] })
      continue
    }
    list = null
    if (block.startsWith('### ')) {
      children.push({ ...base, type: 'heading', tag: 'h3', children: [text(block.slice(4))] })
    } else if (block.startsWith('## ')) {
      children.push({ ...base, type: 'heading', tag: 'h2', children: [text(block.slice(3))] })
    } else {
      children.push({ ...base, type: 'paragraph', textFormat: 0, children: [text(block)] })
    }
  }

  return {
    root: { type: 'root', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, children },
  }
}
