import { Client } from '@notionhq/client';

let notionClient: Client | null = null;

export function getNotionClient(accessToken: string): Client {
  if (!notionClient || notionClient['accessToken'] !== accessToken) {
    notionClient = new Client({
      auth: accessToken,
    });
  }
  return notionClient;
}

export function createNotionClient(accessToken: string): Client {
  return new Client({
    auth: accessToken,
  });
}

