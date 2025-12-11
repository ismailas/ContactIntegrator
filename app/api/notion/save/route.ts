import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { saveContactToNotion } from '@/lib/notion/contact';
import { Contact } from '@/types/contact';
import { NotionDatabaseConfig } from '@/types/notion';
import { DEFAULT_FIELD_MAPPING } from '@/lib/constants';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const integrationToken = cookieStore.get('notion_integration_token')?.value;

    if (!integrationToken) {
      return NextResponse.json(
        { error: 'Not connected to Notion. Please add your integration token in settings.' },
        { status: 401 }
      );
    }

    // Handle both JSON and FormData (for file uploads)
    let body: any;
    let imageBase64: string | null = null;
    let imageMimeType: string | null = null;

    const contentType = request.headers.get('content-type');
    if (contentType?.includes('multipart/form-data')) {
      const formData = await request.formData();
      body = {
        name: formData.get('name') || '',
        phone: formData.get('phone') || '',
        email: formData.get('email') || '',
        company: formData.get('company') || '',
        title: formData.get('title') || '',
        website: formData.get('website') || '',
        source: formData.get('source') || 'business_card',
      };
      
      const imageFile = formData.get('image') as File | null;
      if (imageFile) {
        const arrayBuffer = await imageFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        imageBase64 = buffer.toString('base64');
        imageMimeType = imageFile.type;
      }
    } else {
      body = await request.json();
      // If image is sent as base64 string
      if (body.imageBase64) {
        imageBase64 = body.imageBase64;
        imageMimeType = body.imageMimeType || 'image/jpeg';
      }
    }

    const contact: Contact = {
      name: body.name || '',
      phone: body.phone || '',
      email: body.email || '',
      company: body.company || '',
      title: body.title || '',
      website: body.website || '',
      source: body.source || 'business_card',
    };

    // Get database ID from cookies or use default
    const databaseId = cookieStore.get('notion_database_id')?.value;

    if (!databaseId) {
      return NextResponse.json(
        { error: 'No database selected. Please configure in settings.' },
        { status: 400 }
      );
    }

    // Create database config with default field mapping
    const config: NotionDatabaseConfig = {
      databaseId,
      fieldMapping: DEFAULT_FIELD_MAPPING,
    };

    const pageId = await saveContactToNotion(
      integrationToken, 
      contact, 
      config,
      imageBase64 ? { base64: imageBase64, mimeType: imageMimeType || 'image/jpeg' } : undefined
    );

    return NextResponse.json({
      success: true,
      pageId,
    });
  } catch (error: any) {
    console.error('Error saving contact:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save contact' },
      { status: 500 }
    );
  }
}

