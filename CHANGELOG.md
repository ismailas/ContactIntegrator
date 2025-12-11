# Changelog

## Updated to Use Notion Internal Integration Token

### What Changed

The app now uses **Notion Internal Integration tokens** instead of OAuth, making setup much simpler:

- ✅ No OAuth flow required
- ✅ No redirect URIs to configure
- ✅ Just paste your integration token in the app
- ✅ Simpler authentication process

### How It Works Now

1. Create an Internal Integration in Notion
2. Copy the integration token (starts with `secret_`)
3. Paste it in the app's connection form
4. Share your database with the integration in Notion
5. Start using the app!

### Files Changed

- `components/NotionConnection.tsx` - Now uses token input instead of OAuth
- `app/api/notion/token/route.ts` - New route to save/get integration token
- `app/api/notion/status/route.ts` - Updated to use integration token
- `app/api/notion/save/route.ts` - Updated to use integration token
- `app/api/notion/databases/route.ts` - Updated to use integration token
- `app/api/notion/disconnect/route.ts` - Updated to clear integration token
- `README.md` - Updated setup instructions
- `SETUP.md` - Updated setup instructions
- `.env.local.example` - Simplified (no OAuth credentials needed)

### OAuth Routes (Optional)

The OAuth routes (`app/api/auth/notion/`) are still present but not used by default. They can be removed if you don't plan to use OAuth.

### Benefits

- **Simpler Setup**: No OAuth configuration needed
- **Better UX**: Users just paste a token
- **More Secure**: Token is stored securely in httpOnly cookies
- **Easier Deployment**: No redirect URI configuration needed

