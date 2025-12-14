# Deployment Guide

This guide explains how to deploy Contact Integrator to a production server.

## Prerequisites

- Node.js 18+ installed on your server
- A domain name (optional, but recommended)
- SSH access to your server
- Basic knowledge of Linux/Unix commands

## Step 1: Build the Application

First, build the Next.js application for production:

```bash
npm run build
```

This creates an optimized production build in the `.next` directory.

## Step 2: Configure Environment Variables

Create a `.env.production` file (or set environment variables on your server):

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# App URL (replace with your actual domain)
NEXT_PUBLIC_APP_URL=https://yourdomain.com
# OR if using IP address:
# NEXT_PUBLIC_APP_URL=http://your-server-ip:3000

# Notion OAuth (if using OAuth flow)
NOTION_CLIENT_ID=your_notion_client_id
NOTION_CLIENT_SECRET=your_notion_client_secret
NOTION_REDIRECT_URI=https://yourdomain.com/api/auth/notion/callback
# OR if using IP:
# NOTION_REDIRECT_URI=http://your-server-ip:3000/api/auth/notion/callback

# Notion Integration Token (optional - can be entered in UI)
# NOTION_INTEGRATION_TOKEN=secret_...

# Gemini AI API Key (Recommended)
GEMINI_API_KEY=your_gemini_api_key_here
```

**Important Notes:**
- Replace `yourdomain.com` with your actual domain name
- If using an IP address, replace with your server's IP
- The `PORT` variable controls which port the app runs on (default is 3000)
- Make sure `NOTION_REDIRECT_URI` matches your production URL

## Step 3: Start the Production Server

### Option A: Direct Start (Simple, but not recommended for production)

```bash
npm start
```

This starts the server on port 3000 (or the port specified in the `PORT` environment variable).

To run on a different port:
```bash
PORT=8080 npm start
```

### Option B: Using PM2 (Recommended for Production)

PM2 is a process manager that keeps your app running and restarts it if it crashes.

1. **Install PM2 globally:**
```bash
npm install -g pm2
```

2. **Start the app with PM2:**
```bash
pm2 start npm --name "contact-integrator" -- start
```

Or create a PM2 ecosystem file (`ecosystem.config.js`):

```javascript
module.exports = {
  apps: [{
    name: 'contact-integrator',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

Then start with:
```bash
pm2 start ecosystem.config.js
```

3. **Useful PM2 commands:**
```bash
pm2 list              # List all running apps
pm2 logs              # View logs
pm2 restart all       # Restart all apps
pm2 stop all          # Stop all apps
pm2 delete all        # Remove all apps from PM2
pm2 save              # Save current process list
pm2 startup           # Setup PM2 to start on system boot
```

### Option C: Using systemd (Linux)

Create a systemd service file at `/etc/systemd/system/contact-integrator.service`:

```ini
[Unit]
Description=Contact Integrator Next.js App
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/ContactIntegrator
Environment="NODE_ENV=production"
Environment="PORT=3000"
Environment="NEXT_PUBLIC_APP_URL=https://yourdomain.com"
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Then:
```bash
sudo systemctl daemon-reload
sudo systemctl enable contact-integrator
sudo systemctl start contact-integrator
sudo systemctl status contact-integrator
```

## Step 4: Configure a Reverse Proxy (Recommended)

For production, it's recommended to use a reverse proxy like Nginx or Caddy to handle SSL, domain routing, and serve on port 80/443.

### Nginx Configuration

Install Nginx:
```bash
sudo apt-get update
sudo apt-get install nginx
```

Create a configuration file at `/etc/nginx/sites-available/contact-integrator`:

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
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/contact-integrator /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL with Let's Encrypt

Install Certbot:
```bash
sudo apt-get install certbot python3-certbot-nginx
```

Get SSL certificate:
```bash
sudo certbot --nginx -d yourdomain.com
```

This automatically configures SSL and updates your Nginx config.

## Step 5: Firewall Configuration

Make sure your firewall allows traffic on the necessary ports:

```bash
# If using UFW (Ubuntu)
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 3000/tcp  # Only if accessing directly (not recommended)
sudo ufw enable
```

## Step 6: Verify Deployment

1. Check if the app is running:
```bash
curl http://localhost:3000
```

2. Check logs:
```bash
# If using PM2
pm2 logs contact-integrator

# If using systemd
sudo journalctl -u contact-integrator -f
```

3. Visit your domain in a browser and test the application

## Environment-Specific Configuration

### Development
- Run: `npm run dev`
- Port: 3000 (default)
- URL: `http://localhost:3000`

### Production
- Build: `npm run build`
- Run: `npm start` (or use PM2/systemd)
- Port: Set via `PORT` environment variable (default: 3000)
- URL: Set via `NEXT_PUBLIC_APP_URL` environment variable

## Troubleshooting

### App won't start
- Check if port is already in use: `lsof -i :3000`
- Verify environment variables are set correctly
- Check logs for errors

### Can't access from outside
- Check firewall settings
- Verify reverse proxy configuration
- Ensure domain DNS points to your server IP

### Notion OAuth not working
- Verify `NOTION_REDIRECT_URI` matches your production URL exactly
- Check that the redirect URI is registered in your Notion OAuth app settings

### Build fails
- Ensure all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be 18+)
- Review build errors in the console

## Quick Start Script

Here's a quick deployment script you can use:

```bash
#!/bin/bash
# deploy.sh

echo "Building application..."
npm run build

echo "Starting application with PM2..."
pm2 start npm --name "contact-integrator" -- start

echo "Saving PM2 configuration..."
pm2 save

echo "Deployment complete!"
echo "Check status with: pm2 status"
echo "View logs with: pm2 logs contact-integrator"
```

Make it executable and run:
```bash
chmod +x deploy.sh
./deploy.sh
```

## Updating the Application

When you need to update the app:

1. Pull latest changes: `git pull`
2. Install dependencies: `npm install`
3. Build: `npm run build`
4. Restart: `pm2 restart contact-integrator` (or `sudo systemctl restart contact-integrator`)

## Security Considerations

1. **Never commit `.env` files** - They contain sensitive information
2. **Use HTTPS in production** - Set up SSL certificates
3. **Keep dependencies updated** - Run `npm audit` regularly
4. **Use strong environment variables** - Generate secure tokens
5. **Restrict server access** - Use SSH keys, disable password login
6. **Regular backups** - Backup your database and configuration
