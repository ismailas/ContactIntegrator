import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { listDatabases } from '@/lib/notion/database';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const integrationToken = cookieStore.get('notion_integration_token')?.value;

    if (!integrationToken) {
      return NextResponse.json(
        { error: 'Not connected to Notion. Please add your integration token in settings.' },
        { status: 401 }
      );
    }

    const databases = await listDatabases(integrationToken);

    return NextResponse.json({
      databases,
    });
  } catch (error: any) {
    console.error('Error listing databases:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list databases' },
      { status: 500 }
    );
  }
}

