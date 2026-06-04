# Deployment Guide: Vercel (Frontend) + Render (Backend)

## 📋 Prerequisites

Before deploying, you need:

1. **GitHub Account** - Push your code to GitHub
2. **Vercel Account** - [Sign up](https://vercel.com)
3. **Render Account** - [Sign up](https://render.com)
4. **MongoDB Atlas** - [Free cluster](https://www.mongodb.com/cloud/atlas) (if not already set up)

---

## 🚀 Step 1: Prepare Your Code

### 1.1 Push to GitHub

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - ready for deployment"

# Create a new repository on GitHub (don't initialize with README)
# Then push:
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

### 1.2 Create Environment Files

Create `.env` files for production (these should NOT be committed):

**Server `.env` file (for local testing):**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/govportal
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-app.vercel.app
JWT_SECRET=your-super-secret-key-here-change-this
```

---

## 🌐 Step 2: Deploy Backend to Render

### 2.1 Prepare Render Deployment

1. Go to [render.com](https://render.com) and sign in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select the repository and click "Connect"

### 2.2 Configure Render Service

Fill in the following settings:

| Setting | Value |
|---------|-------|
| **Name** | `govportal-api` |
| **Environment** | `Node` |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Build Command** | `cd server && npm install` |
| **Start Command** | `cd server && npm start` |

### 2.3 Add Environment Variables

In Render dashboard:
1. Scroll down to **"Environment"** section
2. Click **"Add Environment Variable"** and add:

```
MONGODB_URI = mongodb+srv://username:password@cluster.mongodb.net/govportal
NODE_ENV = production
PORT = (leave blank - Render assigns automatically)
CLIENT_URL = https://your-frontend.vercel.app (update after frontend deployment)
JWT_SECRET = your-super-secret-key-change-this
```

### 2.4 Deploy

Click **"Create Web Service"** and wait for deployment to complete.

**Note the deployment URL:** `https://govportal-api.onrender.com`

---

## ⚡ Step 3: Deploy Frontend to Vercel

### 3.1 Deploy with Vercel CLI (Easiest)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Go to client directory
cd client

# Deploy
vercel
```

Follow the prompts:
- Link to existing project? → **No**
- Set project name → `govportal-client`
- Framework → **Create React App**
- Root directory → **./client**

### 3.2 Set Environment Variables in Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project (`govportal-client`)
3. Go to **Settings** → **Environment Variables**
4. Add:

```
REACT_APP_API_URL = https://govportal-api.onrender.com/api
```

5. Click "Save"

### 3.3 Redeploy with Environment Variables

In Vercel dashboard:
1. Go to **Deployments**
2. Click the three dots on latest deployment → **"Redeploy"**
3. Check **"Use existing Environment Variables"**
4. Click **"Redeploy"**

**Note the deployment URL:** `https://govportal-client.vercel.app`

---

## 🔄 Step 4: Update CORS Settings

Now that you have both URLs, update the backend environment:

1. Go to **Render Dashboard** → Your service
2. Go to **Environment** → Edit variables
3. Update `CLIENT_URL`:

```
CLIENT_URL = https://govportal-client.vercel.app
```

4. Click "Save" - service will auto-redeploy

---

## ✅ Step 5: Test Deployment

### 5.1 Test API Health

Open in browser:
```
https://govportal-api.onrender.com/api/health
```

You should see:
```json
{
  "status": "ok",
  "service": "Government Portal API"
}
```

### 5.2 Test Frontend

Open:
```
https://govportal-client.vercel.app
```

Try to:
- Sign up / Sign in
- View admin dashboard (if admin user)
- Submit registration forms

### 5.3 Check Console for Errors

If API calls fail:
1. Open browser DevTools (F12)
2. Check **Console** tab for errors
3. Check **Network** tab to see API requests

---

## 🔧 Troubleshooting

### API Calls Return 404

**Problem:** Frontend can't reach backend
**Solution:** 
- Verify `REACT_APP_API_URL` in Vercel environment variables
- Check CORS settings in backend (`CLIENT_URL`)
- Restart Render service

### CORS Errors

**Problem:** "Access to XMLHttpRequest blocked by CORS policy"
**Solution:**
- Render dashboard → Service environment variables
- Make sure `CLIENT_URL` matches your Vercel domain exactly
- Wait for service to redeploy (check "Events" tab)

### MongoDB Connection Fails

**Problem:** "MongoDB connection failed"
**Solution:**
- Check `MONGODB_URI` is correct
- Verify IP whitelist in MongoDB Atlas includes `0.0.0.0/0`
- Test locally: `npm run test:db` in server folder

### Vercel Build Fails

**Problem:** Deployment fails during build
**Solution:**
- Check **Build Logs** in Vercel dashboard
- Ensure `package.json` in client has all dependencies
- Run locally: `npm run build` to test

---

## 📝 Useful Commands

### Local Testing with Production URLs

To test if frontend can talk to backend:

```bash
# In client directory, create .env.local
REACT_APP_API_URL=https://govportal-api.onrender.com/api

# Then run
npm start
```

### Monitor Backend Logs

Render dashboard → Select service → **"Logs"** tab

### Monitor Frontend Builds

Vercel dashboard → Select project → **"Deployments"** tab

---

## 🚀 Continuous Deployment

Both Vercel and Render automatically redeploy when you push to `main` branch:

```bash
# Make changes locally
git add .
git commit -m "Your changes"
git push origin main

# Vercel and Render will automatically rebuild and deploy!
```

---

## 📞 Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **MongoDB Atlas:** https://docs.atlas.mongodb.com/

---

## ✨ Next Steps

After successful deployment:

1. Test all features thoroughly
2. Set up custom domain (optional)
3. Monitor logs for any issues
4. Scale resources if needed (pay-as-you-go on both platforms)

Happy deploying! 🎉
