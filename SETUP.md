# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NOTION_CLIENT_ID=your_notion_client_id
NOTION_CLIENT_SECRET=your_notion_client_secret
NOTION_REDIRECT_URI=http://localhost:3000/api/auth/notion/callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 3: Create Notion Internal Integration

1. Visit https://www.notion.so/my-integrations
2. Click "New integration"
3. Fill in:
   - **Name**: Contact Integrator
   - **Type**: Internal integration
   - **Associated workspace**: Your workspace
4. Click "Submit" to create the integration
5. Copy the **Integration Token** (starts with `secret_`)
6. You'll use this token in the app (no need to add it to `.env.local` - it's entered in the app UI)

## Step 4: Create Notion Database

1. Create a new database in Notion
2. Add these properties:
   - **Name** (Title) - Required
   - **Phone** (Phone number) - Optional
   - **Email** (Email) - Optional
   - **Company** (Text) - Optional
   - **Title** (Text) - Optional

## Step 5: Share Database with Integration

1. Open your Notion database
2. Click the "..." menu in the top right
3. Click "Add connections" or "Connections"
4. Search for "Contact Integrator" (your integration name)
5. Select it to share the database with the integration

## Step 6: Run the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Step 7: Connect Notion

1. On the home page, find the "Notion Integration" card
2. Paste your integration token (the one starting with `secret_`)
3. Click "Connect"
4. Go to Settings
5. Select your database
6. Click "Save"

## Step 8: Start Scanning!

1. Click "Use Camera" or "From Gallery"
2. Take/select a business card photo
3. Review extracted information
4. Edit if needed
5. Click "Save to Notion"

That's it! Your contacts will be saved to your Notion database.

