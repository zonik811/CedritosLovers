# Deployment Guide - Novaterra Catalog

## Prerequisites

1. **Vercel Account**: Sign up at https://vercel.com
2. **Appwrite Production Database**: Your Appwrite project already set up
3. **GitHub Repository** (optional but recommended): Push your code to GitHub

---

## Environment Variables

You need to configure these environment variables in Vercel:

### Required Variables

```env
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_PROJECT_ID=6949ae79003c38006bfb
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1

# Appwrite Database & Collections
NEXT_PUBLIC_APPWRITE_DATABASE_ID=6949af0700088b53e18f
NEXT_PUBLIC_APPWRITE_COLLECTION_USERS=users_profiles
NEXT_PUBLIC_APPWRITE_COLLECTION_VENDORS=vendors
NEXT_PUBLIC_APPWRITE_COLLECTION_CATEGORIES=categories
NEXT_PUBLIC_APPWRITE_COLLECTION_SUBCATEGORIES=subcategories
NEXT_PUBLIC_APPWRITE_COLLECTION_VENDOR_REQUESTS=vendor_requests
NEXT_PUBLIC_APPWRITE_COLLECTION_REVIEWS=reviews
NEXT_PUBLIC_APPWRITE_COLLECTION_BUS_ROUTES=bus_routes
NEXT_PUBLIC_APPWRITE_COLLECTION_NEWS=news
NEXT_PUBLIC_APPWRITE_COLLECTION_EVENTS=events
```

---

## Deployment Steps

### Option 1: Deploy via Vercel Dashboard (Easiest)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Novaterra Catalog"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Import to Vercel**:
   - Go to https://vercel.com/new
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**:
   - In the import screen, expand "Environment Variables"
   - Add all variables from the list above
   - Click "Deploy"

4. **Wait for Deployment**:
   - Vercel will build and deploy your app
   - You'll get a URL like `your-project.vercel.app`

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Follow prompts**:
   - Set up and deploy: Yes
   - Which scope: Your account
   - Link to existing project: No
   - Project name: novaterra-catalog
   - Directory: ./
   - Override settings: No

5. **Add Environment Variables**:
   ```bash
   vercel env add NEXT_PUBLIC_APPWRITE_PROJECT_ID
   # Repeat for each variable
   ```

6. **Deploy to Production**:
   ```bash
   vercel --prod
   ```

---

## Post-Deployment Checklist

### 1. Verify Deployment
- [ ] Visit your production URL
- [ ] Test authentication (login/register)
- [ ] Test catalog browsing
- [ ] Test vendor details and reviews
- [ ] Test admin panel (with admin account)
- [ ] Test community features (news, events, bus schedules)

### 2. Configure Appwrite for Production

Update Appwrite platform settings to allow your production domain:

1. Go to Appwrite Console → Your Project → Settings
2. Add your Vercel domain to **Platforms**:
   - Platform: Web
   - Name: Production
   - Hostname: `your-project.vercel.app`

### 3. Test PWA Installation

On a mobile device:
1. Visit your production URL
2. Wait for install prompt
3. Click "Instalar"
4. Verify app installs to home screen
5. Test offline functionality

### 4. Create Custom PWA Icons (Recommended)

1. Create 192x192 and 512x512 PNG icons
2. Save as `public/icon-192x192.png` and `public/icon-512x512.png`
3. Push changes and redeploy

---

## Custom Domain (Optional)

1. In Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update Appwrite platforms with your custom domain

---

## Monitoring & Maintenance

### Vercel Analytics
- Enable in Project Settings → Analytics
- Monitor page views, performance, and errors

### Appwrite Monitoring
- Check database usage in Appwrite Console
- Monitor authentication logs
- Review file storage usage

---

## Troubleshooting

### Build Fails
- Check environment variables are set correctly
- Verify Node.js version compatibility (v18+)
- Check build logs in Vercel dashboard

### Appwrite Connection Issues
- Verify Appwrite endpoint is correct
- Check platform settings in Appwrite (allow production domain)
- Verify all collection IDs match

### PWA Not Installing
- Ensure manifest.json is accessible
- Check service worker registration in console
- Verify HTTPS (Vercel provides this automatically)

---

## Success!

Your Novaterra Catalog is now live! 🎉

- Production URL: `https://your-project.vercel.app`
- Admin Panel: `https://your-project.vercel.app/admin`
- PWA: Installable on mobile devices
