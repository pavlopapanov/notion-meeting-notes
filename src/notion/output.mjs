import { getBlockText, listAllBlockChildren } from './blocks.mjs';

function richText(text) {
  return [
    {
      type: 'text',
      text: {
        content: text,
      },
    },
  ];
}

function paragraphBlock(text) {
  return {
    object: 'block',
    type: 'paragraph',
    paragraph: {
      rich_text: richText(text),
    },
  };
}

function heading2Block(text) {
  return {
    object: 'block',
    type: 'heading_2',
    heading_2: {
      rich_text: richText(text),
    },
  };
}

function heading3Block(text) {
  return {
    object: 'block',
    type: 'heading_3',
    heading_3: {
      rich_text: richText(text),
    },
  };
}

function bulletBlock(text) {
  return {
    object: 'block',
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: richText(text),
    },
  };
}

function codeBlock(text, language = 'plain text') {
  return {
    object: 'block',
    type: 'code',
    code: {
      rich_text: richText(text),
      language,
    },
  };
}

function buildAiBlocks(result) {
  const blocks = [];

  blocks.push(heading3Block('Summary'));
  if (result.summary.length) {
    for (const item of result.summary) {
      blocks.push(bulletBlock(item));
    }
  } else {
    blocks.push(paragraphBlock('—'));
  }

  blocks.push(heading3Block('Action items'));
  if (result.action_items.length) {
    for (const item of result.action_items) {
      blocks.push(bulletBlock(item));
    }
  } else {
    blocks.push(paragraphBlock('—'));
  }

  blocks.push(heading3Block('Follow-up (Slack)'));
  blocks.push(codeBlock(result.slack_message));

  blocks.push(heading3Block('Insights'));
  if (result.insights.length) {
    for (const item of result.insights) {
      blocks.push(bulletBlock(item));
    }
  } else {
    blocks.push(paragraphBlock('—'));
  }

  blocks.push(heading3Block('Risks / Blockers'));
  if (result.risks_blockers.length) {
    for (const item of result.risks_blockers) {
      blocks.push(bulletBlock(item));
    }
  } else {
    blocks.push(paragraphBlock('—'));
  }

  return blocks;
}

async function findAiOutputHeading(notion, pageId) {
  const topLevelBlocks = await listAllBlockChildren(notion, pageId);

  for (let i = 0; i < topLevelBlocks.length; i++) {
    const block = topLevelBlocks[i];
    const text = getBlockText(block).trim().toLowerCase();

    const isHeading =
      block.type === 'heading_1' || block.type === 'heading_2' || block.type === 'heading_3';

    if (isHeading && text === 'ai output') {
      return {
        headingBlock: block,
        topLevelBlocks,
        headingIndex: i,
      };
    }
  }

  return null;
}

async function archiveOldAiContent(notion, topLevelBlocks, headingIndex) {
  const blocksToArchive = [];

  for (let i = headingIndex + 1; i < topLevelBlocks.length; i++) {
    const block = topLevelBlocks[i];

    const isHeading =
      block.type === 'heading_1' || block.type === 'heading_2' || block.type === 'heading_3';

    const text = getBlockText(block).trim().toLowerCase();

    if (isHeading && text === 'raw notes') {
      break;
    }

    if (
      isHeading &&
      !['summary', 'action items', 'follow-up (slack)', 'insights', 'risks / blockers'].includes(
        text
      )
    ) {
      break;
    }

    blocksToArchive.push(block.id);
  }

  for (const blockId of blocksToArchive) {
    await notion.blocks.update({
      block_id: blockId,
      in_trash: true,
    });
  }
}

async function appendAiContentAfterHeading(notion, pageId, headingBlockId, result) {
  const blocks = buildAiBlocks(result);

  let previousBlockId = headingBlockId;
  const chunkSize = 50;

  for (let i = 0; i < blocks.length; i += chunkSize) {
    const chunk = blocks.slice(i, i + chunkSize);

    const response = await notion.blocks.children.append({
      block_id: pageId,
      children: chunk,
      after: previousBlockId,
    });

    const createdBlocks = response.results || [];
    if (createdBlocks.length > 0) {
      previousBlockId = createdBlocks[createdBlocks.length - 1].id;
    }
  }
}

async function ensureAiOutputHeadingExists(notion, pageId) {
  const found = await findAiOutputHeading(notion, pageId);
  if (found) return found;

  await notion.blocks.children.append({
    block_id: pageId,
    children: [heading2Block('AI Output')],
  });

  return await findAiOutputHeading(notion, pageId);
}

export async function writeAiOutputToPage(notion, pageId, result) {
  const found = await ensureAiOutputHeadingExists(notion, pageId);

  if (!found) {
    throw new Error('Could not create or find AI Output heading');
  }

  await archiveOldAiContent(notion, found.topLevelBlocks, found.headingIndex);
  await appendAiContentAfterHeading(notion, pageId, found.headingBlock.id, result);
}
