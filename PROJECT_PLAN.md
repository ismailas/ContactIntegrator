# Contact Integrator - Project Plan

## Overview
A web-based application that reads business cards from photos and automatically saves contact information to a Notion database.

## Core Features

### 1. Photo Capture & Upload
- **Gallery Upload**: Allow users to select images from their device
- **Camera Capture**: Access device camera to take photos directly
- **Image Preview**: Show captured/uploaded image before processing
- **Image Validation**: Check image quality and format

### 2. AI/OCR Text Extraction
- **Free OCR Solution**: Use Tesseract.js (client-side) or Google Cloud Vision API (free tier: 1000 requests/month)
- **Extract Fields**:
  - Name
  - Phone Number
  - Email Address
  - Company Name
  - Title/Job Title
- **Data Validation**: Format phone numbers, validate emails
- **Confidence Scoring**: Show extraction confidence for each field

### 3. Data Editing & Review
- **Editable Fields**: Allow users to review and edit extracted data before saving
- **Field Highlighting**: Show which fields were detected vs. manually entered
- **Smart Suggestions**: Auto-format phone numbers, validate email formats
- **Manual Entry Option**: Allow users to manually add contacts if OCR fails

### 4. Notion Integration
- **Connection Management**:
  - OAuth flow for Notion authentication
  - Store connection tokens securely
  - Check connection status
  - Disconnect/reconnect functionality
- **Database Operations**:
  - Create/select Notion database
  - Map fields to Notion properties
  - Save contacts to database
  - Handle duplicate detection
  - Update existing contacts

### 5. Additional Features (Suggestions)
- **Contact History**: Show recently added contacts
- **Batch Processing**: Process multiple business cards at once
- **Export Options**: Export contacts as CSV/JSON
- **Search & Filter**: Search saved contacts in Notion
- **Offline Support**: Queue contacts when offline, sync when online
- **QR Code Support**: Scan QR codes on business cards
- **Contact Groups/Tags**: Organize contacts by categories
- **Reminder Notifications**: Follow-up reminders for contacts
- **Dark Mode**: Better UX for different lighting conditions
- **Mobile Responsive**: Optimized for mobile devices

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (React framework with SSR/SSG)
- **UI Library**: Tailwind CSS + shadcn/ui (modern, accessible components)
- **Image Processing**: 
  - react-image-crop (for image cropping)
  - File API for camera access
- **State Management**: React Context API or Zustand
- **Form Handling**: React Hook Form + Zod validation

### Backend
- **API**: Next.js API Routes (serverless functions)
- **Authentication**: NextAuth.js for Notion OAuth
- **Environment Variables**: .env.local for API keys

### OCR/AI Services
**Option 1: Tesseract.js (Fully Free, Client-Side)**
- Pros: No API costs, works offline, privacy-friendly
- Cons: Less accurate than cloud services, slower processing

**Option 2: Google Cloud Vision API (Free Tier)**
- Pros: Highly accurate, 1000 free requests/month
- Cons: Requires Google Cloud account, internet required

**Option 3: Azure Computer Vision (Free Tier)**
- Pros: Good accuracy, 5000 free transactions/month
- Cons: Requires Azure account

**Recommendation**: Start with Tesseract.js for MVP, add Google Cloud Vision as premium option

### Notion Integration
- **SDK**: @notionhq/client (Official Notion API)
- **OAuth**: Notion OAuth 2.0 flow
- **Database Schema**: Flexible property mapping

## Project Structure

```
ContactIntegrator/
├── app/                          # Next.js 14 App Router
│   ├── (auth)/                  # Auth routes
│   │   ├── login/
│   │   └── callback/
│   ├── (main)/                  # Main app routes
│   │   ├── page.tsx            # Home/Dashboard
│   │   ├── capture/            # Camera/Gallery page
│   │   ├── review/             # Review extracted data
│   │   ├── contacts/           # Contact history
│   │   └── settings/           # Notion settings
│   ├── api/
│   │   ├── auth/
│   │   │   └── notion/
│   │   ├── ocr/
│   │   │   └── extract/
│   │   └── notion/
│   │       ├── connect/
│   │       ├── status/
│   │       └── save/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── CameraCapture.tsx
│   ├── ImageUpload.tsx
│   ├── OCRResult.tsx
│   ├── ContactForm.tsx
│   ├── NotionConnection.tsx
│   └── ContactCard.tsx
├── lib/
│   ├── ocr/
│   │   ├── tesseract.ts
│   │   └── vision-api.ts
│   ├── notion/
│   │   ├── client.ts
│   │   ├── database.ts
│   │   └── contact.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   └── formatting.ts
│   └── constants.ts
├── types/
│   ├── contact.ts
│   └── notion.ts
├── hooks/
│   ├── useCamera.ts
│   ├── useOCR.ts
│   └── useNotion.ts
├── public/
│   └── icons/
├── .env.local.example
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## Implementation Phases

### Phase 1: MVP (Week 1-2)
1. **Setup Project**
   - Initialize Next.js project with TypeScript
   - Setup Tailwind CSS and shadcn/ui
   - Configure environment variables

2. **Basic UI**
   - Create landing page
   - Build camera/gallery upload component
   - Image preview component

3. **OCR Integration**
   - Integrate Tesseract.js
   - Basic text extraction
   - Display raw OCR results

4. **Data Extraction**
   - Implement regex patterns for:
     - Email detection
     - Phone number detection
     - Name extraction (heuristic)
   - Basic field mapping

### Phase 2: Notion Integration (Week 2-3)
1. **Notion OAuth**
   - Setup Notion OAuth app
   - Implement OAuth flow
   - Store tokens securely

2. **Database Management**
   - List user's Notion databases
   - Allow database selection
   - Map contact fields to Notion properties

3. **Save Contacts**
   - Create API endpoint to save contacts
   - Handle Notion API responses
   - Error handling and retries

### Phase 3: Enhanced Features (Week 3-4)
1. **Data Review & Editing**
   - Editable form for extracted data
   - Field validation
   - Smart formatting

2. **Connection Management**
   - Connection status indicator
   - Reconnect functionality
   - Connection testing

3. **Contact History**
   - Display recently added contacts
   - Link to Notion database
   - Search functionality

### Phase 4: Polish & Optimization (Week 4-5)
1. **UI/UX Improvements**
   - Loading states
   - Error messages
   - Success notifications
   - Mobile optimization

2. **Advanced OCR**
   - Add Google Cloud Vision option
   - Improve extraction accuracy
   - Handle multiple languages

3. **Additional Features**
   - Batch processing
   - Offline support
   - Export functionality

## Environment Variables

```env
# Notion OAuth
NOTION_CLIENT_ID=your_notion_client_id
NOTION_CLIENT_SECRET=your_notion_client_secret
NOTION_REDIRECT_URI=http://localhost:3000/api/auth/notion/callback

# Google Cloud Vision (Optional)
GOOGLE_CLIENT_EMAIL=your_service_account_email
GOOGLE_PRIVATE_KEY=your_private_key
GOOGLE_PROJECT_ID=your_project_id

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key

# Database (Optional - for caching)
DATABASE_URL=your_database_url
```

## Notion Database Schema

Recommended Notion database properties:
- **Name** (Title property)
- **Phone** (Phone number property)
- **Email** (Email property)
- **Company** (Text property)
- **Title** (Text property)
- **Added Date** (Created time property)
- **Source** (Select: "Business Card", "Manual")
- **Photo** (Files property - optional)

## Security Considerations

1. **API Keys**: Store securely in environment variables
2. **OAuth Tokens**: Encrypt and store securely
3. **Image Privacy**: Process images client-side when possible
4. **Rate Limiting**: Implement rate limits for API calls
5. **Input Validation**: Validate all user inputs
6. **HTTPS**: Use HTTPS in production

## Deployment

### Recommended Platforms
- **Vercel**: Best for Next.js (recommended)
- **Netlify**: Alternative option
- **Railway**: Good for full-stack apps

### Steps
1. Push code to GitHub
2. Connect to Vercel
3. Configure environment variables
4. Deploy

## Future Enhancements

1. **Mobile App**: React Native version
2. **AI Improvements**: Use GPT-4 Vision for better extraction
3. **Contact Deduplication**: Smart duplicate detection
4. **CRM Integration**: Connect to other CRMs (HubSpot, Salesforce)
5. **Team Features**: Shared databases, permissions
6. **Analytics**: Track usage, success rates
7. **Multi-language**: Support for multiple languages
8. **Voice Notes**: Add voice notes to contacts

## Success Metrics

- **Accuracy**: >90% field extraction accuracy
- **Speed**: <5 seconds per business card
- **User Satisfaction**: Easy to use, minimal clicks
- **Reliability**: 99%+ successful saves to Notion

## Getting Started Checklist

- [ ] Create Next.js project
- [ ] Setup Tailwind CSS and UI components
- [ ] Create Notion OAuth app
- [ ] Implement camera/gallery access
- [ ] Integrate OCR library
- [ ] Build data extraction logic
- [ ] Create Notion API integration
- [ ] Build review/edit interface
- [ ] Add connection management
- [ ] Test end-to-end flow
- [ ] Deploy to production

---

**Next Steps**: Review this plan and let me know if you'd like to proceed with implementation or modify any aspects!

