# GitHub & Vercel Deployment Guide — TikTok Genius

## 1. Push to GitHub
1. Extract `TikTok-Genius-GitHub-Vercel-Deploy.zip`.
2. Initialize Git and push to a new GitHub repository:
   ```bash
   cd TikTok-Genius-Vercel-Deploy
   git init
   git add .
   git commit -m "Initial commit: TikTok Genius v3.0.0"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/tiktok-genius.git
   git push -u origin main
   ```

## 2. Deploy on Vercel
1. Log in to [Vercel](https://vercel.com) and click **Add New &rarr; Project**.
2. Import your `tiktok-genius` GitHub repository.
3. Vercel automatically detects `vercel.json` and configures:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build:web`
   - **Output Directory:** `dist/renderer`
   - **Install Command:** `npm install`
4. (Optional) Under **Environment Variables**, add:
   - `VITE_TIKTOK_CLIENT_KEY` = Your TikTok Developer Portal Client Key
5. Click **Deploy**. Your live HTTPS URL will be ready in ~30 seconds.
