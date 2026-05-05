import { Client as NotionClient } from '@notionhq/client';

import { config } from '../config.mjs';
import { getPagesToProcess, getPageMeta, updatePageStatus } from '../notion/pages.mjs';
import { flattenBlocks, extractRawNotesFromBlocks } from '../notion/blocks.mjs';
import { writeAiOutputToPage } from '../notion/output.mjs';
import { getProvider } from '../providers/index.mjs';

import prompt1on1 from '../prompts/1-1.js';
import promptWorkshop from '../prompts/workshop.js';
import promptSync from '../prompts/sync.js';
import promptRetro from '../prompts/retro.js';
import promptMentoring from '../prompts/mentoring.js';
import promptOther from '../prompts/other.js';

const notion = new NotionClient({
  auth: config.notionApiKey,
});

if (!config.notionDatabaseId) {
  throw new Error('NOTION_DATABASE_ID is missing. Run npm run generate:notion-database first.');
}

const aiProvider = getProvider(config.aiProvider);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getPromptByType(meta, rawNotes) {
  const promptMap = {
    '1:1': prompt1on1,
    Workshop: promptWorkshop,
    Sync: promptSync,
    Retro: promptRetro,
    Mentoring: promptMentoring,
    Other: promptOther,
  };

  const selectedPromptBuilder = promptMap[meta.type] || promptOther;
  return selectedPromptBuilder(meta, rawNotes);
}

async function processPage(page) {
  const meta = getPageMeta(page);
  console.log(`\nProcessing: ${meta.name} [${meta.type}]`);

  const flatBlocks = await flattenBlocks(notion, page.id);
  const rawNotes = extractRawNotesFromBlocks(flatBlocks);

  if (!rawNotes) {
    console.warn(`No Raw Notes found in page: ${meta.name}`);
    return;
  }

  const prompt = getPromptByType(meta, rawNotes);
  const aiResult = await aiProvider.generate(prompt);

  await writeAiOutputToPage(notion, page.id, aiResult);
  await updatePageStatus(notion, page.id);

  console.log(`Done: ${meta.name}`);
}

async function main() {
  console.log('Looking for pages to process...');
  console.log(`AI provider: ${aiProvider.name}`);

  const pages = await getPagesToProcess(notion, config.notionDatabaseId);

  if (!pages.length) {
    console.log('No pages found.');
    return;
  }

  console.log(`Found ${pages.length} page(s).`);

  for (const page of pages) {
    try {
      await processPage(page);
      await sleep(700);
    } catch (error) {
      console.error(`Failed to process page ${page.id}:`, error.message);
    }
  }

  console.log('\nFinished.');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
