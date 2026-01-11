# Audit Backend API

Backend API for the Audit Application built with Node.js, Express, MongoDB, and Puppeteer.

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or cloud - MongoDB Atlas)
- Chrome/Chromium (for Puppeteer)

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string:

```env
MONGODB_URI=mongodb://localhost:27017/audit_db
```

4. Start the development server:

```bash
npm run dev
```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/                    # Configuration
│   │   ├── database.js            # MongoDB connection
│   │   ├── multer.js              # File upload config
│   │   └── index.js               # App configuration
│   ├── controllers/               # Request handlers
│   │   ├── audit.controller.js    # Audit CRUD
│   │   ├── auditJob.controller.js # Audit job processing
│   │   ├── session.controller.js
│   │   └── report.controller.js
│   ├── middleware/                # Custom middleware
│   │   ├── errorHandler.js        # Global error handler
│   │   ├── notFound.js            # 404 handler
│   │   ├── asyncHandler.js        # Async wrapper
│   │   └── requestLogger.js       # Request logging
│   ├── models/                    # MongoDB Schemas
│   │   ├── AuditResult.js         # Audit data schema
│   │   ├── Session.js             # User sessions schema
│   │   └── Report.js              # Reports history schema
│   ├── routes/                    # API routes
│   │   ├── audit.routes.js        # Audit CRUD routes
│   │   ├── auditJob.routes.js     # Audit job routes
│   │   ├── session.routes.js
│   │   └── report.routes.js
│   ├── services/                  # Business logic
│   │   ├── audit.service.js       # Audit database operations
│   │   ├── auditProcessor.service.js    # Audit orchestration
│   │   ├── jobQueue.service.js    # Job queue management
│   │   ├── websiteFetcher.service.js    # Puppeteer scraping
│   │   ├── accessibilityAnalyzer.service.js # WCAG analysis
│   │   ├── session.service.js
│   │   └── report.service.js
│   ├── utils/                     # Helpers
│   └── app.js                     # Express app setup
├── uploads/                       # Uploaded HTML files
├── screenshots/                   # Page screenshots
├── .env.example                   # Environment template
├── package.json
├── README.md
└── server.js                      # Entry point
```

## 🔗 API Endpoints

### Health Check

- `GET /health` - Server health status
- `GET /api` - API documentation

### Audit Jobs (Core API)

| Method   | Endpoint                    | Description                         |
| -------- | --------------------------- | ----------------------------------- |
| `POST`   | `/api/audit`                | Submit new audit (URL or HTML file) |
| `GET`    | `/api/audit/:jobId/status`  | Check audit progress                |
| `GET`    | `/api/audit/:jobId/results` | Get audit results                   |
| `DELETE` | `/api/audit/:jobId`         | Cancel audit job                    |
| `GET`    | `/api/audit/queue/stats`    | Get queue statistics                |

#### Submit Audit Request Examples

**URL-based audit:**

```bash
curl -X POST http://localhost:5000/api/audit \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "auditType": "accessibility"}'
```

**File-based audit:**

```bash
curl -X POST http://localhost:5000/api/audit \
  -F "htmlFile=@page.html" \
  -F "auditType=accessibility"
```

**Response:**

```json
{
  "success": true,
  "message": "Audit job submitted successfully",
  "data": {
    "jobId": "job_abc123",
    "status": "pending",
    "statusUrl": "/api/audit/job_abc123/status",
    "resultsUrl": "/api/audit/job_abc123/results"
  }
}
```

#### Check Status Response

```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123",
    "status": "running",
    "progress": {
      "percent": 45,
      "steps": {
        "fetching": { "status": "completed", "progress": 100 },
        "analyzing": { "status": "running", "progress": 50 },
        "scoring": { "status": "pending", "progress": 0 },
        "generating": { "status": "pending", "progress": 0 }
      }
    },
    "timing": {
      "estimatedTimeRemaining": 12,
      "createdAt": "2024-01-10T10:00:00Z",
      "startedAt": "2024-01-10T10:00:01Z"
    }
  }
}
```

#### Get Results Response

```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123",
    "status": "completed",
    "results": {
      "score": 75,
      "scores": {
        "accessibility": 70,
        "performance": 85,
        "bestPractices": 80,
        "seo": 65
      },
      "issues": [...],
      "summary": {
        "totalIssues": 12,
        "criticalIssues": 2,
        "seriousIssues": 4,
        "moderateIssues": 4,
        "minorIssues": 2
      },
      "recommendations": [...]
    }
  }
}
```

### Audit Records

| Method   | Endpoint               | Description                |
| -------- | ---------------------- | -------------------------- |
| `GET`    | `/api/audits`          | Get all audits (paginated) |
| `GET`    | `/api/audits/stats`    | Get audit statistics       |
| `GET`    | `/api/audits/recent`   | Get recent audits          |
| `GET`    | `/api/audits/:auditId` | Get single audit           |
| `DELETE` | `/api/audits/:auditId` | Delete audit               |

### Sessions

| Method | Endpoint                            | Description        |
| ------ | ----------------------------------- | ------------------ |
| `GET`  | `/api/sessions`                     | Get all sessions   |
| `POST` | `/api/sessions`                     | Create new session |
| `GET`  | `/api/sessions/:sessionId`          | Get single session |
| `POST` | `/api/sessions/:sessionId/activity` | Log activity       |

### Reports

| Method | Endpoint                          | Description         |
| ------ | --------------------------------- | ------------------- |
| `GET`  | `/api/reports`                    | Get all reports     |
| `POST` | `/api/reports`                    | Create new report   |
| `GET`  | `/api/reports/:reportId`          | Get single report   |
| `POST` | `/api/reports/:reportId/share`    | Generate share link |
| `GET`  | `/api/reports/shared/:shareToken` | Get shared report   |

## 🛡️ Security Features

- **Helmet** - Sets various HTTP headers for security
- **CORS** - Cross-Origin Resource Sharing configured
- **Rate Limiting** - 100 requests per 15 minutes per IP
- **Input Validation** - Using express-validator
- **File Type Validation** - Only HTML files accepted for upload

## 📊 Accessibility Analysis

The API performs WCAG 2.1 compliance checks including:

- **Level A (Must Have)**

  - Image alt text
  - Link accessible names
  - Button accessible names
  - Form labels
  - Page title
  - HTML lang attribute
  - Heading structure

- **Level AA (Should Have)**
  - Color contrast (4.5:1 ratio)
  - Focus visibility
  - Target size

## 📝 Environment Variables

| Variable       | Description                  | Default                              |
| -------------- | ---------------------------- | ------------------------------------ |
| `NODE_ENV`     | Environment mode             | `development`                        |
| `PORT`         | Server port                  | `5000`                               |
| `MONGODB_URI`  | MongoDB connection string    | `mongodb://localhost:27017/audit_db` |
| `CORS_ORIGIN`  | Allowed CORS origin          | `http://localhost:5173`              |
| `JWT_SECRET`   | JWT secret key               | -                                    |
| `JWT_EXPIRE`   | JWT expiration               | `7d`                                 |
| `FRONTEND_URL` | Frontend URL for share links | `http://localhost:5173`              |

## 🏃 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

## 📦 Dependencies

| Package              | Purpose                           |
| -------------------- | --------------------------------- |
| `express`            | Web framework                     |
| `mongoose`           | MongoDB ODM                       |
| `puppeteer`          | Headless browser for web scraping |
| `multer`             | File upload handling              |
| `cors`               | Cross-origin requests             |
| `helmet`             | Security headers                  |
| `morgan`             | Request logging                   |
| `express-rate-limit` | Rate limiting                     |
| `express-validator`  | Input validation                  |
| `uuid`               | Unique ID generation              |
| `bull`               | Job queue (optional, for Redis)   |
| `dotenv`             | Environment variables             |
