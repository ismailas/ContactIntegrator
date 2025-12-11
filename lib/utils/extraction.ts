import { ExtractedData } from '@/types/contact';
import { extractEmail, extractPhone, isValidEmail, isValidPhone } from './validation';
import { extractName, extractCompany, extractTitle, cleanText } from './formatting';

export async function extractContactData(rawText: string): Promise<ExtractedData> {
  const cleanedText = cleanText(rawText);
  const lines = cleanedText.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  // Extract email
  const email = extractEmail(cleanedText) || '';
  const emailConfidence = email && isValidEmail(email) ? 0.9 : 0;

  // Extract phone
  const phone = extractPhone(cleanedText) || '';
  const phoneConfidence = phone && isValidPhone(phone) ? 0.85 : 0;

  // Extract name (usually first line without email/phone)
  const name = extractName(cleanedText, lines);
  const nameConfidence = name.length > 0 ? 0.7 : 0;

  // Extract company
  const company = extractCompany(cleanedText, lines);
  const companyConfidence = company.length > 0 ? 0.65 : 0;

  // Extract title
  const title = extractTitle(cleanedText, lines);
  const titleConfidence = title.length > 0 ? 0.6 : 0;

  // Extract website
  const websiteRegex = /(?:https?:\/\/)?(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)/gi;
  const websiteMatch = cleanedText.match(websiteRegex);
  const website = websiteMatch ? websiteMatch[0] : '';
  const websiteConfidence = website.length > 0 ? 0.75 : 0;

  return {
    rawText: cleanedText,
    name,
    phone,
    email,
    company,
    title,
    website,
    confidence: {
      name: nameConfidence,
      phone: phoneConfidence,
      email: emailConfidence,
      company: companyConfidence,
      title: titleConfidence,
      website: websiteConfidence,
    },
  };
}

