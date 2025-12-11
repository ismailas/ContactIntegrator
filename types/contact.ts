export interface Contact {
  id?: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  website?: string;
  photoUrl?: string;
  extractedAt?: Date;
  source?: 'business_card' | 'manual';
  confidence?: {
    name?: number;
    phone?: number;
    email?: number;
    company?: number;
    title?: number;
    website?: number;
  };
}

export interface ExtractedData {
  rawText: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  website: string;
  confidence: {
    name: number;
    phone: number;
    email: number;
    company: number;
    title: number;
    website: number;
  };
}

