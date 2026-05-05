export function getPlainTextFromRichText(richText = []) {
  return richText.map((item) => item.plain_text || '').join('');
}

export function getBlockText(block) {
  const supported = [
    'paragraph',
    'heading_1',
    'heading_2',
    'heading_3',
    'bulleted_list_item',
    'numbered_list_item',
    'to_do',
    'toggle',
    'quote',
    'callout',
    'code',
  ];

  if (!supported.includes(block.type)) return '';

  const value = block[block.type];
  if (!value) return '';

  if (block.type === 'to_do') {
    const checked = value.checked ? '[x] ' : '[ ] ';
    return checked + getPlainTextFromRichText(value.rich_text || []);
  }

  return getPlainTextFromRichText(value.rich_text || []);
}

export async function listAllBlockChildren(notion, blockId) {
  let results = [];
  let cursor = undefined;

  while (true) {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100,
    });

    results = results.concat(response.results);

    if (!response.has_more) break;
    cursor = response.next_cursor;
  }

  return results;
}

export async function flattenBlocks(notion, blockId, depth = 0) {
  const children = await listAllBlockChildren(notion, blockId);
  let output = [];

  for (const block of children) {
    output.push({
      block,
      depth,
    });

    if (block.has_children) {
      const nested = await flattenBlocks(notion, block.id, depth + 1);
      output = output.concat(nested);
    }
  }

  return output;
}

export function extractRawNotesFromBlocks(flatBlocks) {
  let insideRawNotes = false;
  const lines = [];

  for (const { block, depth } of flatBlocks) {
    const text = getBlockText(block).trim();
    if (!text) continue;

    const normalized = text.toLowerCase();

    const isHeading =
      block.type === 'heading_1' || block.type === 'heading_2' || block.type === 'heading_3';

    if (isHeading && normalized === 'raw notes') {
      insideRawNotes = true;
      continue;
    }

    if (insideRawNotes && isHeading && normalized === 'ai output') {
      break;
    }

    if (insideRawNotes) {
      const indent = depth > 0 ? '  '.repeat(depth) : '';
      lines.push(indent + text);
    }
  }

  return lines.join('\n').trim();
}
