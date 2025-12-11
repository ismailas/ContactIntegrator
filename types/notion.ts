export interface NotionDatabase {
  id: string;
  title: string;
  url: string;
  properties: NotionProperty[];
}

export interface NotionProperty {
  id: string;
  name: string;
  type: string;
}

export interface NotionConnection {
  access_token: string;
  token_type: string;
  bot_id: string;
  workspace_name: string;
  workspace_icon?: string;
  workspace_id: string;
  owner?: {
    type: string;
    user: {
      object: string;
      id: string;
    };
  };
}

export interface NotionDatabaseConfig {
  databaseId: string;
  fieldMapping: {
    name: string;
    phone: string;
    email: string;
    company: string;
    title: string;
    website: string;
  };
}

