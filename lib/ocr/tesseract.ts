import { createWorker } from 'tesseract.js';

let worker: any = null;

export async function initializeOCR() {
  if (!worker) {
    worker = await createWorker('eng');
    // Set OCR parameters for better accuracy
    await worker.setParameters({
      tessedit_pageseg_mode: '6', // Assume uniform block of text
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@.-+() /',
    });
  }
  return worker;
}

export async function extractTextFromImage(imageFile: File | Blob): Promise<string> {
  try {
    const ocrWorker = await initializeOCR();
    const { data } = await ocrWorker.recognize(imageFile, {
      rectangle: undefined, // Process entire image
    });
    console.log('OCR Raw Text:', data.text); // Debug log
    console.log('OCR Confidence:', data.confidence); // Debug log
    return data.text;
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Failed to extract text from image');
  }
}

export async function terminateOCR() {
  if (worker) {
    await worker.terminate();
    worker = null;
  }
}

