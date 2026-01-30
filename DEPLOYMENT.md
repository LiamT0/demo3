# BidWise Deployment Guide

## Prerequisites

Before deploying to Netlify, ensure you have:
- Node.js 18+ installed
- npm or yarn package manager
- Git installed
- A Netlify account (free tier works)
- GitHub/GitLab account for repository hosting

## Local Development Setup

### 1. Install Dependencies

```bash
cd bidwise
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 3. Test Netlify Functions Locally (Optional)

Install Netlify CLI:
```bash
npm install -g netlify-cli
```

Run with functions:
```bash
netlify dev
```

## Deployment to Netlify

### Option 1: Deploy via Netlify CLI (Recommended for Testing)

#### Step 1: Login to Netlify
```bash
netlify login
```

#### Step 2: Initialize Netlify Site
```bash
netlify init
```

Follow the prompts:
- Create & configure a new site
- Choose your team
- Site name: `bidwise-demo` (or your preferred name)
- Build command: `npm run build`
- Directory to deploy: `dist`
- Netlify functions folder: `functions`

#### Step 3: Deploy
```bash
netlify deploy --prod
```

Your site will be live at: `https://bidwise-demo.netlify.app`

### Option 2: Deploy via GitHub (Recommended for Production)

#### Step 1: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial BidWise commit"
git branch -M main
git remote add origin https://github.com/yourusername/bidwise.git
git push -u origin main
```

#### Step 2: Connect to Netlify

1. Go to [Netlify](https://app.netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Choose GitHub and select your repository
4. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `functions`

#### Step 3: Deploy

Click "Deploy site" and Netlify will:
- Install dependencies
- Build your application
- Deploy to a custom URL

### Option 3: Deploy via Netlify Drop

1. Build locally:
```bash
npm run build
```

2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag and drop the `dist` folder
4. Your site is live instantly!

Note: This method doesn't include serverless functions.

## Environment Variables

### Required Variables (for production features)

Add these in Netlify Dashboard → Site settings → Environment variables:

```env
# Anthropic API (for AI chat)
ANTHROPIC_API_KEY=your_anthropic_api_key

# Supabase (for database)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Authentication (choose one)
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
# OR
VITE_FIREBASE_API_KEY=your_firebase_key

# Email service (for bid notifications)
SENDGRID_API_KEY=your_sendgrid_key

# Google Calendar (for scheduling)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Setting Environment Variables

Via Netlify CLI:
```bash
netlify env:set ANTHROPIC_API_KEY "your_key_here"
```

Via Netlify Dashboard:
1. Go to Site settings
2. Click "Environment variables"
3. Click "Add a variable"
4. Enter key and value
5. Save

## Custom Domain Setup

### Step 1: Add Custom Domain

In Netlify Dashboard:
1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain (e.g., `bidwise.yourcompany.com`)

### Step 2: Configure DNS

Add these DNS records in your domain registrar:

**For subdomain (recommended):**
```
Type: CNAME
Name: bidwise
Value: your-site-name.netlify.app
```

**For apex domain:**
```
Type: A
Name: @
Value: 75.2.60.5
```

### Step 3: Enable HTTPS

Netlify automatically provisions SSL certificates via Let's Encrypt.
- Go to Domain settings → HTTPS
- Enable "Force HTTPS"

## Production Checklist

Before going live, ensure:

### Performance
- [ ] Enable build caching
- [ ] Configure asset optimization
- [ ] Set up CDN headers
- [ ] Enable Brotli compression

### Security
- [ ] Set up authentication (Clerk/Supabase/Firebase)
- [ ] Configure CORS policies
- [ ] Add rate limiting to API endpoints
- [ ] Enable HTTPS force redirect
- [ ] Set security headers

### Monitoring
- [ ] Set up Netlify Analytics
- [ ] Configure error tracking (Sentry)
- [ ] Set up uptime monitoring
- [ ] Configure backup strategy

### Features
- [ ] Test AI chat functionality
- [ ] Verify email notifications
- [ ] Test file import/export
- [ ] Check Google Calendar sync
- [ ] Test on mobile devices

## Advanced Configuration

### Custom Build Command

Edit `netlify.toml`:

```toml
[build]
  command = "npm run build && npm run postbuild"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"
  NPM_FLAGS = "--legacy-peer-deps"
```

### Redirect Rules

Add to `netlify.toml`:

```toml
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Headers Configuration

```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

## Database Setup (Production)

### Using Supabase

#### Step 1: Create Supabase Project
1. Go to [Supabase](https://supabase.com)
2. Create new project
3. Note your project URL and anon key

#### Step 2: Create Tables
Run the SQL from `database/SCHEMA.md` in Supabase SQL Editor

#### Step 3: Set Up Row Level Security

```sql
-- Enable RLS on all tables
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Example policy: Users can only see vendors in their locations
CREATE POLICY "Users see vendors in their locations"
ON vendors FOR SELECT
TO authenticated
USING (
  location = ANY(
    SELECT unnest(locations) 
    FROM users 
    WHERE users.id = auth.uid()
  )
);
```

#### Step 4: Connect Frontend

Update `src/lib/supabase.js`:

```javascript
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

## Troubleshooting

### Build Fails

**Issue:** "Module not found" errors
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Issue:** "Out of memory" during build
**Solution:** Add to `netlify.toml`:
```toml
[build.environment]
  NODE_OPTIONS = "--max-old-space-size=4096"
```

### Functions Not Working

**Issue:** 404 on function endpoints
**Solution:** 
- Ensure `functions` folder is in project root
- Check `netlify.toml` has correct functions directory
- Verify function files export `handler`

### Slow Initial Load

**Solution:**
- Enable build plugins for optimization
- Add `preload` tags for critical assets
- Use route-based code splitting

## Continuous Deployment

Every push to `main` branch automatically:
1. Triggers new build
2. Runs tests (if configured)
3. Deploys to production
4. Sends deployment notification

### Branch Deploys

Push to feature branches to create preview deployments:
```bash
git checkout -b feature/new-dashboard
git push origin feature/new-dashboard
```

Preview URL: `https://feature-new-dashboard--bidwise.netlify.app`

## Monitoring & Analytics

### View Deployment Logs
```bash
netlify logs
```

### Check Function Logs
```bash
netlify functions:logs ai-chat
```

### Analytics Dashboard
1. Go to Netlify Dashboard
2. Click on your site
3. Navigate to "Analytics" tab

## Rollback

If deployment has issues:

```bash
# View previous deploys
netlify deploy:list

# Rollback to specific deploy
netlify rollback --deploy-id <deploy-id>
```

Or via Dashboard:
1. Go to Deploys
2. Find working deploy
3. Click "Publish deploy"

## Support

- Netlify Docs: https://docs.netlify.com
- Netlify Community: https://answers.netlify.com
- GitHub Issues: https://github.com/yourusername/bidwise/issues

## Cost Estimation

**Netlify Free Tier Includes:**
- 100 GB bandwidth/month
- 300 build minutes/month
- 125k function requests/month
- Automatic HTTPS
- Continuous deployment

**Upgrade needed when:**
- Traffic > 100 GB/month
- Need team collaboration
- Require role-based access control
- Want advanced analytics

Estimated cost for 1000 users: $19-49/month

---

## Quick Start Commands

```bash
# Local development
npm install
npm run dev

# Deploy to Netlify
netlify login
netlify init
netlify deploy --prod

# Check deployment status
netlify status

# View live site
netlify open
```

## Next Steps

After deployment:
1. Test all features in production
2. Set up monitoring and alerts
3. Configure backup strategy
4. Train users on the platform
5. Gather feedback and iterate
