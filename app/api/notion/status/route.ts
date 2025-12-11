import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { testNotionConnection } from '@/lib/notion/contact';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const integrationToken = cookieStore.get('notion_integration_token')?.value;

    if (!integrationToken) {
      return NextResponse.json({
        connected: false,
        workspaceName: null,
      });
    }

    const isConnected = await testNotionConnection(integrationToken);
    
    // Try to get workspace info
    let workspaceName = null;
    if (isConnected) {
      try {
        const workspaceInfo = cookieStore.get('notion_workspace_name')?.value;
        workspaceName = workspaceInfo || null;
      } catch (error) {
        // Ignore error
      }
    }

    return NextResponse.json({
      connected: isConnected,
      workspaceName,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to check connection status' },
      { status: 500 }
    );
  }
}

