export async function getPagesToProcess(notion, databaseId) {
  const pages = [];
  let cursor = undefined;

  while (true) {
    const response = await notion.databases.query({
      database_id: databaseId,
      start_cursor: cursor,
      page_size: 100,
      filter: {
        and: [
          {
            property: 'Status',
            select: {
              equals: 'Raw notes',
            },
          },
          {
            property: 'Raw ready',
            checkbox: {
              equals: true,
            },
          },
          {
            property: 'Processed',
            checkbox: {
              equals: false,
            },
          },
        ],
      },
    });

    pages.push(...response.results);

    if (!response.has_more) break;
    cursor = response.next_cursor;
  }

  return pages;
}

export function getPageMeta(page) {
  const props = page.properties || {};

  const name = props.Name?.title?.map((t) => t.plain_text).join('') || 'Untitled meeting';

  const type = props.Type?.select?.name || 'Other';
  const people = props.People?.rich_text?.map((t) => t.plain_text).join('') || '';
  const date = props.Date?.date?.start || '';

  return {
    name,
    type,
    people,
    date,
  };
}

export async function updatePageStatus(notion, pageId) {
  await notion.pages.update({
    page_id: pageId,
    properties: {
      Processed: {
        checkbox: true,
      },
      Status: {
        select: {
          name: 'Processed',
        },
      },
    },
  });
}
