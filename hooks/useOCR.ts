'use client';

import { useState } from 'react';
import { extractTextFromImage } from '@/lib/ocr/tesseract';
import { extractContactData } from '@/lib/utils/extraction';
import { ExtractedData } from '@/types/contact';

export function useOCR() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);

  const extractTextWithGemini = async (imageFile: File): Promise<{ text: string; structured?: any }> => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch('/api/ocr/gemini', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      // If Gemini is not configured, fall back to Tesseract
      if (response.status === 500 && errorData.error?.includes('not configured')) {
        throw new Error('FALLBACK_TO_TESSERACT');
      }
      throw new Error(errorData.error || 'Failed to extract text');
    }

    const data = await response.json();
    return { text: data.text, structured: data.structured };
  };

  const processImage = async (imageFile: File) => {
    setIsProcessing(true);
    setError(null);
    setExtractedData(null);

    try {
      let rawText: string;
      let structuredData: any = null;
      
      // Try Gemini first (more accurate)
      try {
        const geminiResult = await extractTextWithGemini(imageFile);
        rawText = geminiResult.text;
        structuredData = geminiResult.structured;
        console.log('Gemini Extracted Text:', rawText);
        if (structuredData) {
          console.log('Gemini Structured Data:', structuredData);
        }
      } catch (geminiError) {
        // Fallback to Tesseract if Gemini fails or is not configured
        if (geminiError instanceof Error && geminiError.message === 'FALLBACK_TO_TESSERACT') {
          console.log('Falling back to Tesseract OCR...');
          rawText = await extractTextFromImage(imageFile);
          console.log('Tesseract Extracted Text:', rawText);
        } else {
          throw geminiError;
        }
      }
      
      // If we have structured data from Gemini, use it directly
      if (structuredData) {
        const data: ExtractedData = {
          rawText: structuredData.rawText || rawText,
          name: structuredData.name || '',
          phone: structuredData.phone || '',
          email: structuredData.email || '',
          company: structuredData.company || '',
          title: structuredData.title || '',
          website: structuredData.website || '',
          confidence: {
            name: structuredData.name ? 0.95 : 0,
            phone: structuredData.phone ? 0.95 : 0,
            email: structuredData.email ? 0.95 : 0,
            company: structuredData.company ? 0.90 : 0,
            title: structuredData.title ? 0.85 : 0,
            website: structuredData.website ? 0.90 : 0,
          },
        };
        setExtractedData(data);
        return data;
      }
      
      // Otherwise, use the existing extraction logic
      const data = await extractContactData(rawText);
      
      setExtractedData(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process image';
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setExtractedData(null);
    setError(null);
    setIsProcessing(false);
  };

  return {
    processImage,
    isProcessing,
    error,
    extractedData,
    reset,
  };
}

