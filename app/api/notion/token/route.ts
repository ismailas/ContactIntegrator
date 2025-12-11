import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { testNotionConnection } from '@/lib/notion/contact';
import { Client } from '@notionhq/client';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('notion_integration_token')?.value;

    if (!token) {
      return NextResponse.json({ token: null });
    }

    return NextResponse.json({ token });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get token' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { error: 'Integration token is required' },
        { status: 400 }
      );
    }

    // Validate token by testing connection
    const isValid = await testNotionConnection(token);
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid integration token. Please check your token and ensure the integration has proper permissions.' },
        { status: 401 }
      );
    }

    // Try to get workspace info
    let workspaceName = null;
    try {
      const notion = new Client({ auth: token });
      const user = await notion.users.me();
      // For internal integrations, we can't get workspace name directly
      // But we can confirm the token works
      workspaceName = 'Connected';
    } catch (error) {
      // Ignore error, token is still valid
    }

    // Store token in cookies
    const cookieStore = await cookies();
    cookieStore.set('notion_integration_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });

    if (workspaceName) {
      cookieStore.set('notion_workspace_name', workspaceName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return NextResponse.json({
      success: true,
      workspaceName,
    });
  } catch (error: any) {
    console.error('Error saving token:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save token' },
      { status: 500 }
    );
  }
}

