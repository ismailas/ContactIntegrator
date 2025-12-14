# Contact Integrator

A web-based application that reads business cards from photos and automatically saves contact information to a Notion database.

## Features

- 📸 **Photo Capture**: Upload from gallery or use device camera
- 🤖 **AI-Powered OCR**: Extract text from business cards using Google Gemini AI (free tier) or Tesseract.js fallback
- ✏️ **Editable Review**: Review and edit extracted information before saving
- 🔗 **Notion Integration**: Seamlessly save contacts to your Notion database
- 🎨 **Modern UI**: Beautiful, responsive interface built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **OCR**: Google Gemini AI (free tier: 60 req/min) with Tesseract.js fallback
- **Notion API**: Official Notion SDK
- **Form Handling**: React Hook Form + Zod

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- A Notion account
- A Notion Internal Integration (see setup below)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ContactIntegrator
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
# App (optional)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Notion Integration Token (optional - can also be entered in the app UI)
# NOTION_INTEGRATION_TOKEN=secret_...

# Gemini AI API Key (Recommended - Free tier: 60 requests/minute)
# Get your free API key at: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here
```

### Setting up Google Gemini API (Recommended for Better Accuracy)

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key
5. Add it to your `.env.local` file as `GEMINI_API_KEY`

**Note**: If you don't set up Gemini API, the app will automatically fall back to Tesseract.js (client-side OCR). Gemini provides much better accuracy for business cards!

### Setting up Notion Internal Integration

1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Fill in the details:
   - **Name**: Contact Integrator
   - **Type**: Internal integration
   - **Associated workspace**: Select your workspace
4. Click "Submit" to create the integration
5. Copy the **Integration Token** (starts with `secret_`)
6. **Important**: Share your database with the integration:
   - Open your Notion database
   - Click the "..." menu → "Add connections"
   - Search for "Contact Integrator" and select it

### Creating a Notion Database

1. Create a new database in Notion
2. Add the following properties:
   - **Name** (Title property) - Required
   - **Phone** (Phone number property) - Optional
   - **Email** (Email property) - Optional
   - **Company** (Text property) - Optional
   - **Title** (Text property) - Optional

### Running the Application

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Connect your Notion integration:
   - On the home page, find the "Notion Integration" card
   - Paste your integration token (starts with `secret_`)
   - Click "Connect"

4. Configure your database:
   - Go to Settings
   - Select the database where you want to save contacts
   - Click "Save"
   - **Make sure** you've shared the database with your integration in Notion

5. Start scanning business cards:
   - Click "Use Camera" or "From Gallery"
   - Take/select a photo of a business card
   - Review the extracted information
   - Edit if needed
   - Click "Save to Notion"

## Project Structure

```
ContactIntegrator/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── settings/          # Settings page
│   ├── contacts/          # Contacts page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── CameraCapture.tsx
│   ├── ContactForm.tsx
│   └── NotionConnection.tsx
├── lib/                   # Utility libraries
│   ├── ocr/              # OCR functions
│   ├── notion/           # Notion API functions
│   └── utils/            # Utility functions
├── types/                # TypeScript types
└── hooks/                # React hooks
```

## How It Works

1. **Image Capture**: User takes a photo or uploads an image
2. **OCR Processing**: Google Gemini AI (or Tesseract.js fallback) extracts text from the image
3. **Data Extraction**: Smart algorithms extract:
   - Name (from first lines)
   - Phone (using regex patterns)
   - Email (using regex patterns)
   - Company (identifying business keywords)
   - Title (identifying job title keywords)
4. **Review & Edit**: User can review and edit all extracted fields
5. **Save to Notion**: Contact is saved to the selected Notion database

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_APP_URL` | Your app URL | Optional |
| `NOTION_INTEGRATION_TOKEN` | Notion integration token (can also be entered in UI) | Optional |
| `GEMINI_API_KEY` | Google Gemini API key for better OCR accuracy (free tier available) | Optional (falls back to Tesseract.js) |

## Deployment

### Vercel (Recommended for Easy Deployment)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

Vercel automatically handles:
- HTTPS/SSL certificates
- Custom domains
- Environment variables
- Automatic deployments on git push

### Self-Hosted Server Deployment

For deploying to your own server (VPS, cloud instance, etc.):

#### Quick Start

1. **Build the application:**
```bash
npm run build
```

2. **Set environment variables:**
```bash
export PORT=3000
export NODE_ENV=production
export NEXT_PUBLIC_APP_URL=http://your-server-ip:3000
# Or with domain:
# export NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

3. **Start the production server:**
```bash
npm start
```

The app will run on the port specified by the `PORT` environment variable (default: 3000).

#### Using PM2 (Recommended for Production)

PM2 keeps your app running and automatically restarts it if it crashes:

```bash
# Install PM2
npm install -g pm2

# Start the app
pm2 start npm --name "contact-integrator" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

#### Environment Variables for Production

Create a `.env.production` file or set these environment variables:

```env
PORT=3000
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NOTION_REDIRECT_URI=https://yourdomain.com/api/auth/notion/callback
GEMINI_API_KEY=your_gemini_api_key_here
```

**Important:** Replace `yourdomain.com` with your actual domain or server IP address.

#### Using a Reverse Proxy (Nginx)

For production, use Nginx as a reverse proxy to handle SSL and serve on port 80/443:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- **Netlify** - Similar to Vercel, supports Next.js
- **Railway** - Simple deployment with automatic HTTPS
- **AWS Amplify** - AWS-managed hosting
- **Docker** - Containerize and deploy anywhere
- **Self-hosted** - Your own server/VPS (see above)

## Troubleshooting

### OCR not working
- Make sure images are clear and well-lit
- Try different image formats (JPG, PNG)
- Check browser console for errors

### Notion connection fails
- Verify integration token is correct (starts with `secret_`)
- Make sure you've shared your database with the integration in Notion
- Check that the integration has access to your workspace

### Database not saving
- Verify database is selected in Settings
- Check database has required properties
- Ensure Notion integration has access to the database

## Future Enhancements

- [ ] Support for multiple languages
- [ ] Batch processing (multiple cards at once)
- [ ] Google Cloud Vision API integration (more accurate)
- [ ] Contact deduplication
- [ ] Export to CSV/JSON
- [ ] Mobile app version
- [ ] Offline support with sync

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

