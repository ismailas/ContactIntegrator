export function capitalizeWords(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractName(text: string, lines: string[]): string {
  // Usually the name is on the first or second line
  // Look for lines that don't contain email, phone, or common business words
  const businessWords = ['inc', 'llc', 'ltd', 'corp', 'company', 'co', '@', 'www', 'http'];
  
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i].trim();
    if (line.length > 0 && line.length < 50) {
      // Check if it doesn't contain business indicators
      const lowerLine = line.toLowerCase();
      const hasBusinessWord = businessWords.some(word => lowerLine.includes(word));
      const hasEmail = lowerLine.includes('@');
      const hasPhone = /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(line);
      
      if (!hasBusinessWord && !hasEmail && !hasPhone) {
        return capitalizeWords(line);
      }
    }
  }
  
  return '';
}

export function extractCompany(text: string, lines: string[]): string {
  // Company is usually after name, look for business-related words
  const businessIndicators = ['inc', 'llc', 'ltd', 'corp', 'company', 'co', 'group', 'enterprises'];
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (businessIndicators.some(indicator => lowerLine.includes(indicator))) {
      return capitalizeWords(line);
    }
  }
  
  // If no business indicator, look for longer lines that might be company names
  for (const line of lines) {
    if (line.length > 5 && line.length < 50 && !line.includes('@') && !/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(line)) {
      return capitalizeWords(line);
    }
  }
  
  return '';
}

export function extractTitle(text: string, lines: string[]): string {
  // Title keywords
  const titleKeywords = ['manager', 'director', 'president', 'ceo', 'cto', 'cfo', 'vp', 'vice', 'head', 'lead', 'senior', 'junior', 'assistant', 'executive', 'specialist', 'coordinator', 'analyst', 'engineer', 'developer', 'designer'];
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (titleKeywords.some(keyword => lowerLine.includes(keyword))) {
      return capitalizeWords(line);
    }
  }
  
  return '';
}

