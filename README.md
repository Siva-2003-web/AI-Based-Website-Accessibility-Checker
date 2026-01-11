# Accessibility Audit Platform

A comprehensive web accessibility auditing platform designed to help developers and organizations ensure their websites meet WCAG standards. This application performs automated audits, generates detailed reports, and tracks accessibility improvements over time.

## 🚀 Features

- **Automated Audits**: Run comprehensive accessibility checks using Axe-core and Puppeteer.
- **Multi-Category Analysis**: Checks for Accessibility, Performance, Security, SEO, and Best Practices.
- **Detailed Reports**: Generate in-depth reports with actionable insights and code snippets.
- **Audit History**: Track compliance scores over time to monitor progress.
- ** comparisons**: Compare audit results between different versions or dates.
- **Visualizations**: Interactive charts and graphs to visualize compliance data.
- **Export Options**: Export reports in PDF, JSON, CSV, or HTML formats.
- **WCAG Reference**: Built-in guide to WCAG criteria.
- **WCAG Reference**: Built-in guide to WCAG criteria.

## 📸 Screenshots

<!--
    PLACE YOUR SCREENSHOTS HERE
    1. Take screenshots of your application.
    2. Save them to the `assets/screenshots` folder.
    3. Rename them to match the filenames below (dashboard.png, audit-results.png) or update the links.
-->

### Initial Starting Page

![Initial Starting Page](assets/screenshots/home-page.png)

### Dashboard

![Dashboard Preview](assets/screenshots/dashboard.png)

### Audit Results

![Audit Results 1](assets/screenshots/audit-results-1.png)
![Audit Results 2](assets/screenshots/audit-results-2.png)
![Audit Results 3](assets/screenshots/audit-results-3.png)
![Audit Results 4](assets/screenshots/audit-results-4.png)

## 🛠️ Technology Stack

### Frontend

- **Framework**: React (Vite)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: Zustand
- **Visualizations**: Anime.js, Charting libraries
- **PDF Generation**: jsPDF, html2canvas

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Caching**: Redis (Optional/Configurable)
- **Auditing Engine**: Puppeteer, Axe-core
- **Logging**: Winston

## 📋 Prerequisites

- Node.js (v18+)
- npm or yarn
- MongoDB Account (Atlas) or Local Instance

## 🏃‍♂️ Getting Started Locally

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file based on `.env.example` (if available) or add:
    ```env
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/audit_db
    # Add other keys as required (JWT_SECRET, etc.)
    ```
4.  Start the server:
    ```bash
    npm run dev
    ```

### 3. Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file:
    ```env
    VITE_API_BASE_URL=http://localhost:5000/api
    ```
4.  Start the development server:
    ```bash
    npm run dev
    ```

## 🚀 Deployment

The project is configured for deployment on **Vercel** (Frontend) and **Render** (Backend) with **MongoDB Atlas**.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed step-by-step deployment instructions.

## 📚 API Documentation

The backend provides a RESTful API. Once running locally, you can access the API at `http://localhost:5000/api`.

Key Endpoints:

- `POST /api/audit`: Submit a new URL for auditing.
- `GET /api/audits/:id`: Retrieve audit results.
- `GET /api/reports`: List generated reports.
- `GET /api/wcag`: Browse WCAG criteria.

## 📄 License

This project is licensed under the ISC License.
