import { Client } from '@notionhq/client';
import { NotionDatabase, NotionProperty } from '@/types/notion';

export async function listDatabases(accessToken: string): Promise<NotionDatabase[]> {
  const notion = new Client({ auth: accessToken });
  
  try {
    const response = await notion.search({
      filter: {
        property: 'object',
        value: 'database',
      },
    });

    const databases: NotionDatabase[] = [];
    
    for (const result of response.results) {
      if ('title' in result && Array.isArray(result.title)) {
        const title = result.title.map((t: any) => t.plain_text).join('');
        databases.push({
          id: result.id,
          title: title || 'Untitled Database',
          url: result.url,
          properties: await getDatabaseProperties(accessToken, result.id),
        });
      }
    }

    return databases;
  } catch (error) {
    console.error('Error listing databases:', error);
    throw error;
  }
}

export async function getDatabaseProperties(accessToken: string, databaseId: string): Promise<NotionProperty[]> {
  const notion = new Client({ auth: accessToken });
  
  try {
    const response = await notion.databases.retrieve({ database_id: databaseId });
    const properties: NotionProperty[] = [];

    for (const [key, value] of Object.entries(response.properties)) {
      properties.push({
        id: key,
        name: key,
        type: value.type,
      });
    }

    return properties;
  } catch (error) {
    console.error('Error getting database properties:', error);
    throw error;
  }
}

