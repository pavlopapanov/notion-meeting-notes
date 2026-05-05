import fs from 'node:fs/promises';
import path from 'node:path';
import prompts from 'prompts';
import { Client as NotionClient } from '@notionhq/client';

import { config } from '../config.mjs';

const ENV_PATH = path.resolve(process.cwd(), '.env');

const notion = new NotionClient({
  auth: config.notionApiKey,
});

async function updateEnvDatabaseId(databaseId) {
  let envContent = '';

  try {
    envContent = await fs.readFile(ENV_PATH, 'utf8');
  } catch {
    throw new Error('.env file not found. Run npm run init first.');
  }

  const normalizedDatabaseId = databaseId.replace(/-/g, '');

  if (envContent.includes('NOTION_DATABASE_ID=')) {
    envContent = envContent.replace(
      /^NOTION_DATABASE_ID=.*$/m,
      `NOTION_DATABASE_ID=${normalizedDatabaseId}`
    );
  } else {
    envContent += `\nNOTION_DATABASE_ID=${normalizedDatabaseId}\n`;
  }

  await fs.writeFile(ENV_PATH, envContent, 'utf8');

  return normalizedDatabaseId;
}

function richText(content) {
  return [
    {
      type: 'text',
      text: {
        content,
      },
    },
  ];
}

async function main() {
  console.log('\nNotion Database Generator\n');

  const { parentPageId } = await prompts({
    type: 'text',
    name: 'parentPageId',
    message: 'Enter parent Notion page ID where the database should be created:',
    validate: (value) => (value ? true : 'Parent page ID is required'),
  });

  if (!parentPageId) {
    console.log('Cancelled.');
    return;
  }

  const database = await notion.databases.create({
    parent: {
      type: 'page_id',
      page_id: parentPageId,
    },
    title: richText('Meeting Notes'),
    properties: {
      Name: {
        title: {},
      },
      Type: {
        select: {
          options: [
            { name: 'Other', color: 'gray' },
            { name: 'Retro', color: 'blue' },
            { name: 'Sync', color: 'green' },
            { name: 'Workshop', color: 'purple' },
            { name: '1:1', color: 'orange' },
            { name: 'Mentoring', color: 'pink' },
          ],
        },
      },
      Date: {
        date: {},
      },
      People: {
        rich_text: {},
      },
      Status: {
        select: {
          options: [
            { name: 'Raw notes', color: 'yellow' },
            { name: 'Processed', color: 'green' },
            { name: 'Follow-up sent', color: 'blue' },
          ],
        },
      },
      'Raw ready': {
        checkbox: {},
      },
      Processed: {
        checkbox: {},
      },
    },
  });

  console.log(`Database created: ${database.url}`);

  const savedDatabaseId = await updateEnvDatabaseId(database.id);

  console.log(`NOTION_DATABASE_ID updated in .env: ${savedDatabaseId}`);

  await notion.pages.create({
    parent: {
      database_id: database.id,
    },
    properties: {
      Name: {
        title: richText('Start Here'),
      },
      Type: {
        select: {
          name: 'Other',
        },
      },
      Status: {
        select: {
          name: 'Raw notes',
        },
      },
      'Raw ready': {
        checkbox: false,
      },
      Processed: {
        checkbox: false,
      },
    },
    children: [
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: richText('Raw Notes'),
        },
      },
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: richText('Paste or write your meeting notes here.'),
        },
      },
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: richText('AI Output'),
        },
      },
    ],
  });

  console.log('Starter page created successfully.');
  console.log('\nNext step:');
  console.log('1. Open the generated Notion database.');
  console.log('2. Add meeting notes under Raw Notes.');
  console.log('3. Set Raw ready = true.');
  console.log('4. Run npm start.\n');
}

main().catch((error) => {
  console.error('Failed:', error.message);
  process.exit(1);
});
