# Deployment Guide

This guide outlines the steps to deploy the application using Vercel (Frontend), Render (Backend), and MongoDB Atlas (Database).

## Prerequisites

- GitHub account
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- [Render](https://render.com/) account
- [Vercel](https://vercel.com/) account

---

## 1. Database Setup (MongoDB Atlas)

1. Log in to your MongoDB Atlas account.
2. Create a new **Cluster** (Shared/Free tier is sufficient for testing).
3. In **Database Access**, create a database user with a username and password.
4. In **Network Access**, allow access from anywhere (`0.0.0.0/0`) or specific IPs.
5. Go to **Database > Connect > Drivers**.
6. Copy the Connection String (URI). It will look like:
   `mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority`
   _Remember to replace `<password>` with your actual user password._

---

## 2. Backend Deployment (Render)

1. Log in to your Render Dashboard.
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Select the `backend` directory purely if your repo is a monorepo, otherwise follow the root settings:
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Scroll down to **Environment Variables** and add the following:
   - `MONGODB_URI`: (Paste your MongoDB Atlas Connection String here)
   - `PORT`: `10000` (Render's default port. Your app listens on `process.env.PORT`)
   - `CORS_ORIGIN`: (Add your Vercel frontend URL here once you have it, e.g. `https://your-frontend.vercel.app`. For now, you can perform the initial deploy without it or set it to `*` temporarily if needed).
   - Add any other environment variables your backend requires (e.g., `JWT_SECRET`, `NODE_ENV=production`).
6. Click **Create Web Service**.
7. Once deployed, Render will provide a URL (e.g., `https://your-app-backend.onrender.com`). Copy this URL.

---

## 3. Frontend Deployment (Vercel)

1. Log in to your Vercel Dashboard.
2. Click **Add New ...** > **Project**.
3. Import your GitHub repository.
4. Configure the project:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend` (Edit this to point to the frontend folder)
5. **Build and Output Settings**:
   - The defaults for Vite (Build: `vite build`, Output: `dist`) should work automatically.
6. **Environment Variables**:
   - Add variables to point to your deployed backend.
   - `VITE_API_BASE_URL`: `https://your-app-backend.onrender.com/api` (Append `/api` to the backend URL).
   - Ensure you redeploy after setting environment variables if you set them after the build starts.
7. Click **Deploy**.

## Final Steps

- Verify that the frontend can successfully communicate with the backend.
- Check Render logs and Vercel logs for any errors during the initial usage.
