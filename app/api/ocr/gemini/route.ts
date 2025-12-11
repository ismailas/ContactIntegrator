import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Helper function to list available models
async function getAvailableModels(apiKey: string): Promise<string[]> {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Try to get available models
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    if (data.models) {
      return data.models
        .filter((model: any) => model.supportedGenerationMethods?.includes('generateContent'))
        .map((model: any) => model.name.replace('models/', ''));
    }
  } catch (error) {
    console.error('Error fetching available models:', error);
  }
  return [];
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;

    if (!imageFile) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    // Convert image to base64
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString('base64');
    const mimeType = imageFile.type;

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Get available models first
    const availableModels = await getAvailableModels(apiKey);
    console.log('Available Gemini models:', availableModels);
    
    // Try different model names - use available models if found, otherwise try common ones
    let modelNames: string[] = [];
    
    if (availableModels.length > 0) {
      // Use available models, prioritizing ones with "flash" or "pro" in the name
      modelNames = availableModels
        .filter(name => name.includes('gemini'))
        .sort((a, b) => {
          // Prioritize flash and pro models
          if (a.includes('flash') && !b.includes('flash')) return -1;
          if (!a.includes('flash') && b.includes('flash')) return 1;
          if (a.includes('pro') && !b.includes('pro')) return -1;
          return 0;
        });
    }
    
    // Fallback to common model names if no models were found
    if (modelNames.length === 0) {
      modelNames = [
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-pro',
      ];
    }

    let text = '';
    let lastError: any = null;

    // Create prompt for structured business card extraction
    const structuredPrompt = `Extract contact information from this business card image. Analyze the image and return a JSON object with the following structure:
{
  "name": "Full name of the person",
  "phone": "Phone number (if found)",
  "email": "Email address (if found)",
  "company": "Company or organization name (if found)",
  "title": "Job title or position (if found)",
  "website": "Website URL (if found, include http:// or https:// if present)",
  "rawText": "All text content from the card as it appears"
}

Rules:
- Only include fields that are clearly visible and identifiable
- Leave fields as empty strings ("") if not found
- For name: Extract the person's full name (usually the largest text or first line)
- For company: Extract the company/organization name (often includes words like Inc, LLC, Corp, Ltd, or is a distinct business name)
- For title: Extract job title/position (e.g., CEO, Manager, Director, Engineer, etc.)
- For phone: Extract phone number in any format
- For email: Extract email address
- For website: Extract website URL (look for www., .com, .org, .net, etc. or full URLs starting with http:// or https://)
- For rawText: Include all visible text from the card, preserving line breaks

Return ONLY valid JSON, no additional text or explanations.`;

    // Try each model until one works
    for (const modelName of modelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        
        // Process image with Gemini for structured extraction
        const result = await model.generateContent([
          structuredPrompt,
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
        ]);

        const response = await result.response;
        const responseText = response.text();
        
        // Try to parse as JSON (structured data)
        try {
          // Extract JSON from response (might have markdown code blocks)
          let jsonText = responseText.trim();
          if (jsonText.startsWith('```json')) {
            jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
          } else if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```\n?/g, '').trim();
          }
          
          const structuredData = JSON.parse(jsonText);
          console.log(`Successfully used Gemini model: ${modelName} (structured extraction)`);
          
          // Return both structured data and raw text
          return NextResponse.json({ 
            text: structuredData.rawText || responseText,
            structured: structuredData 
          });
        } catch (parseError) {
          // If JSON parsing fails, return raw text
          console.log('Failed to parse structured data, returning raw text');
          text = responseText;
          console.log(`Successfully used Gemini model: ${modelName} (raw text)`);
          break;
        }
      } catch (modelError: any) {
        console.log(`Gemini model ${modelName} not available, trying next...`);
        lastError = modelError;
        continue; // Try next model
      }
    }

    if (!text) {
      throw lastError || new Error('All Gemini models failed. Please check your API key and available models.');
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error('Gemini OCR Error:', error);
    return NextResponse.json(
      { error: 'Failed to process image with Gemini' },
      { status: 500 }
    );
  }
}
