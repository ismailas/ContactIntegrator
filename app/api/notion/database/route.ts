import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const databaseId = cookieStore.get('notion_database_id')?.value;

    return NextResponse.json({
      databaseId: databaseId || null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get database' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { databaseId } = body;

    if (!databaseId) {
      return NextResponse.json(
        { error: 'Database ID is required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set('notion_database_id', databaseId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });

    return NextResponse.json({
      success: true,
      databaseId,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save database' },
      { status: 500 }
    );
  }
}

