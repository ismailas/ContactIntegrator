import { Client } from '@notionhq/client';
import { Contact } from '@/types/contact';
import { NotionDatabaseConfig } from '@/types/notion';
import { getDatabaseProperties } from './database';
import FormData from 'form-data';

export async function saveContactToNotion(
  accessToken: string,
  contact: Contact,
  config: NotionDatabaseConfig,
  imageData?: { base64: string; mimeType: string }
): Promise<string> {
  const notion = new Client({ auth: accessToken });

  try {
    // First, get the database schema to understand property types
    const dbProperties = await getDatabaseProperties(accessToken, config.databaseId);
    const propertyMap = new Map(
      dbProperties.map(prop => [prop.name.toLowerCase(), prop])
    );

    // Also get full property details from the database
    const dbResponse = await notion.databases.retrieve({ database_id: config.databaseId });
    const fullPropertyMap = new Map(
      Object.entries(dbResponse.properties).map(([key, value]: [string, any]) => [
        key.toLowerCase(),
        value,
      ])
    );

    const properties: any = {};

    // Helper function to get property value based on actual type
    const getPropertyValue = (propName: string, value: string, defaultType: string) => {
      const prop = fullPropertyMap.get(propName.toLowerCase());
      const propType = prop?.type || defaultType;

      // Skip empty values for most types
      if (!value || value.trim() === '') {
        if (propType === 'title') {
          return { title: [] };
        }
        if (propType === 'rich_text') {
          return { rich_text: [] };
        }
        if (propType === 'phone_number' || propType === 'email') {
          return { [propType]: null };
        }
        if (propType === 'select') {
          return { select: null };
        }
        return null;
      }

      switch (propType) {
        case 'title':
          return {
            title: [
              {
                text: {
                  content: value,
                },
              },
            ],
          };
        case 'rich_text':
          return {
            rich_text: [
              {
                text: {
                  content: value,
                },
              },
            ],
          };
        case 'phone_number':
          return {
            phone_number: value,
          };
        case 'email':
          return {
            email: value,
          };
        case 'url':
          return {
            url: value,
          };
        case 'select':
          // For select, we can create new options by providing the name
          // Notion will automatically create the option if it doesn't exist
          const selectOptions = prop?.select?.options || [];
          const matchingOption = selectOptions.find(
            (opt: any) => opt.name.toLowerCase() === value.toLowerCase()
          );
          
          if (matchingOption) {
            // Use existing option
            return {
              select: {
                name: matchingOption.name,
              },
            };
          } else {
            // Create new option - Notion API will automatically create it
            console.log(`Creating new select option "${value}" for property "${propName}"`);
            return {
              select: {
                name: value,
              },
            };
          }
        case 'multi_select':
          return {
            multi_select: value.split(',').map(v => ({ name: v.trim() })),
          };
        default:
          // For unknown types, try rich_text as fallback
          console.warn(`Unknown property type "${propType}" for "${propName}". Using rich_text.`);
          return {
            rich_text: [
              {
                text: {
                  content: value,
                },
              },
            ],
          };
      }
    };

    // Map Name field - find the title property
    const titleProperty = dbProperties.find(p => p.type === 'title');
    if (titleProperty && contact.name) {
      properties[titleProperty.name] = getPropertyValue(
        titleProperty.name,
        contact.name || 'Unknown',
        'title'
      );
    } else if (config.fieldMapping.name && contact.name) {
      // Fallback to mapped name
      const nameValue = getPropertyValue(
        config.fieldMapping.name,
        contact.name || 'Unknown',
        'title'
      );
      if (nameValue) {
        properties[config.fieldMapping.name] = nameValue;
      }
    }

    // Map Phone field
    if (config.fieldMapping.phone && contact.phone) {
      const phoneValue = getPropertyValue(
        config.fieldMapping.phone,
        contact.phone,
        'phone_number'
      );
      if (phoneValue) {
        properties[config.fieldMapping.phone] = phoneValue;
      }
    }

    // Map Email field
    if (config.fieldMapping.email && contact.email) {
      const emailValue = getPropertyValue(
        config.fieldMapping.email,
        contact.email,
        'email'
      );
      if (emailValue) {
        properties[config.fieldMapping.email] = emailValue;
      }
    }

    // Map Company field
    if (config.fieldMapping.company && contact.company) {
      const companyValue = getPropertyValue(
        config.fieldMapping.company,
        contact.company,
        'rich_text'
      );
      if (companyValue) {
        properties[config.fieldMapping.company] = companyValue;
      }
    }

    // Map Title/Job Title field - detect if it's a select type
    if (config.fieldMapping.title && contact.title) {
      console.log('Mapping title field:', config.fieldMapping.title, 'with value:', contact.title);
      
      // Check the actual property type first
      const titleProp = fullPropertyMap.get(config.fieldMapping.title.toLowerCase());
      const titlePropType = titleProp?.type || 'rich_text';
      
      console.log('Title property type detected:', titlePropType);
      
      // Use the detected type instead of defaulting to 'rich_text'
      const titleValue = getPropertyValue(
        config.fieldMapping.title,
        contact.title,
        titlePropType
      );
      
      if (titleValue) {
        properties[config.fieldMapping.title] = titleValue;
        console.log('Title property set:', config.fieldMapping.title, titleValue);
      } else {
        console.warn('Title value was null/empty after getPropertyValue');
      }
    } else {
      console.warn('Title not mapped - fieldMapping.title:', config.fieldMapping.title, 'contact.title:', contact.title);
    }

    // Map Website field
    if (config.fieldMapping.website && contact.website) {
      const websiteValue = getPropertyValue(
        config.fieldMapping.website,
        contact.website,
        'url'
      );
      if (websiteValue) {
        properties[config.fieldMapping.website] = websiteValue;
      }
    }

    // Create the page first
    const response = await notion.pages.create({
      parent: {
        database_id: config.databaseId,
      },
      properties,
    });

    // Add image to "Name Card" property if image is provided
    if (imageData) {
      try {
        // Debug: Log all properties to see what's available
        console.log('Available properties:', Object.keys(dbResponse.properties));
        console.log('Property types:', Object.entries(dbResponse.properties).map(([k, v]: [string, any]) => `${k}: ${v.type}`));
        
        // Look for "Name Card" file property (case-insensitive, also try variations)
        const nameCardProperty = Object.entries(dbResponse.properties).find(
          ([key, value]: [string, any]) => {
            const lowerKey = key.toLowerCase();
            return (lowerKey === 'name card' || lowerKey === 'namecard' || lowerKey.includes('card')) && value.type === 'files';
          }
        );

        if (nameCardProperty) {
          const [propName, prop] = nameCardProperty;
          console.log(`Found "Name Card" property: ${propName}`);
          const fileName = `business-card-${Date.now()}.${imageData.mimeType.split('/')[1] || 'jpg'}`;
          
          // Step 1: Create file upload object
          const fileUploadResponse = await fetch('https://api.notion.com/v1/file_uploads', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Notion-Version': '2022-06-28',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              mode: 'single_part',
              filename: fileName,
            }),
          });

          if (!fileUploadResponse.ok) {
            const errorText = await fileUploadResponse.text();
            console.error('File upload creation error:', errorText);
            throw new Error(`Failed to create file upload object: ${fileUploadResponse.status}`);
          }

          const fileUploadData = await fileUploadResponse.json();
          console.log('File upload data:', fileUploadData);
          const { upload_url, id: fileUploadId } = fileUploadData;

          // Step 2: Upload the file content
          const fileBuffer = Buffer.from(imageData.base64, 'base64');
          
          // Manually construct multipart/form-data body
          const boundary = `----WebKitFormBoundary${Date.now()}${Math.random().toString(36).substring(2, 15)}`;
          const CRLF = '\r\n';
          
          let body = '';
          body += `--${boundary}${CRLF}`;
          body += `Content-Disposition: form-data; name="file"; filename="${fileName}"${CRLF}`;
          body += `Content-Type: ${imageData.mimeType}${CRLF}`;
          body += CRLF;
          
          // Convert body string to buffer and append file buffer
          const bodyStart = Buffer.from(body, 'utf-8');
          const bodyEnd = Buffer.from(`${CRLF}--${boundary}--${CRLF}`, 'utf-8');
          const multipartBody = Buffer.concat([bodyStart, fileBuffer, bodyEnd]);

          const uploadResponse = await fetch(upload_url, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Notion-Version': '2022-06-28',
              'Content-Type': `multipart/form-data; boundary=${boundary}`,
              'Content-Length': multipartBody.length.toString(),
            },
            body: multipartBody,
          });

          if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            console.error('File upload error:', errorText);
            throw new Error(`Failed to upload file content: ${uploadResponse.status}`);
          }

          console.log('File uploaded successfully, fileUploadId:', fileUploadId);

          // Step 3: Attach the uploaded file to the page property
          console.log('Step 3: Attaching file to property:', propName);
          try {
            await notion.pages.update({
              page_id: response.id,
              properties: {
                [propName]: {
                  type: 'files',
                  files: [
                    {
                      type: 'file_upload',
                      file_upload: {
                        id: fileUploadId,
                      },
                    },
                  ],
                },
              },
            });
            console.log('Successfully attached file to property');
          } catch (updateError: any) {
            console.error('Error updating page with file:', updateError);
            console.error('Property name used:', propName);
            console.error('File upload ID:', fileUploadId);
            throw updateError;
          }
        } else {
          console.log('No "Name Card" file property found. Available file properties:', 
            Object.entries(dbResponse.properties)
              .filter(([k, v]: [string, any]) => v.type === 'files')
              .map(([k]) => k)
          );
          // If no "Name Card" property, add image as a block to the page
          const dataUrl = `data:${imageData.mimeType};base64,${imageData.base64}`;
          await notion.blocks.children.append({
            block_id: response.id,
            children: [
              {
                object: 'block',
                type: 'image',
                image: {
                  type: 'external',
                  external: {
                    url: dataUrl,
                  },
                },
              },
            ],
          });
          console.log('Added image as block instead');
        }
      } catch (imageError) {
        console.error('Error adding image to Notion:', imageError);
        // Continue even if image upload fails - the contact is already saved
      }
    }

    return response.id;
  } catch (error) {
    console.error('Error saving contact to Notion:', error);
    throw error;
  }
}

export async function testNotionConnection(accessToken: string): Promise<boolean> {
  try {
    const notion = new Client({ auth: accessToken });
    await notion.users.me();
    return true;
  } catch (error) {
    return false;
  }
}

