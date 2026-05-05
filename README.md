# Personal Productivity Analytics Dashboard

A complete full-stack web application for tracking, analyzing, and visualizing personal productivity metrics. Built with React, Node.js, Express, PostgreSQL, and deployed on Vercel.

## 📊 Features

### Data Input
- Form to enter total productive hours per day
- Optional hourly time blocks (e.g., 4–6 PM)
- Productivity score assignment for each time block
- Date-based productivity log storage

### Database
- PostgreSQL via Neon (serverless, free, Vercel-optimized)
- Persistent storage with efficient querying
- Automatic timestamps and data integrity

### Analytics & Insights
- **Weekly & Monthly Summaries** - Aggregate productivity across time periods
- **3-Day & 7-Day Moving Averages** - Trend analysis using simple-statistics library
- **Peak Productivity Detection** - Identifies optimal working hours from time blocks
- **Hourly Breakdown** - Shows productivity score distribution across 24 hours

### Dashboard
- Clean, responsive React interface
- Interactive Plotly charts with hover, zoom, and date range filtering
- Moving average visualization overlaid on raw data
- Peak hours heatmap showing optimal productivity windows
- Real-time statistics cards (daily, weekly, monthly summaries)

## 🏗️ Architecture

### Frontend
- **React 18** with Vite
- **react-plotly.js** for interactive charts
- **Axios** for API communication
- Responsive CSS Grid layout

### Backend
- **Node.js + Express** running as Vercel Serverless Functions
- API functions in `/api` folder (auto-deployed by Vercel)
- CORS configured for same-domain deployment
- Connection pooling for PostgreSQL

### Database
- **PostgreSQL** via Neon serverless platform
- Tables: `productivity_logs` and `time_blocks`
- Indexes for fast queries
- SSL-enabled connections

### Deployment
- **Vercel** for frontend and backend
- Single platform for everything (no need for multiple services)
- Automatic CI/CD from git

## 📁 Folder Structure

```
.
├── api/                           # Backend Serverless Functions
│   ├── logs.js                   # POST /api/logs (create log)
│   ├── logs/
│   │   ├── daily.js              # GET /api/logs/daily (fetch logs)
│   │   ├── weekly.js             # GET /api/logs/weekly (weekly summary)
│   │   └── monthly.js            # GET /api/logs/monthly (monthly summary)
│   └── analytics/
│       ├── moving-average.js     # GET /api/analytics/moving-average
│       └── peak-hours.js         # GET /api/analytics/peak-hours
├── lib/
│   ├── db.js                     # PostgreSQL connection pool
│   └── analytics.js              # Analytics calculations
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LogForm.jsx       # Data input form
│   │   │   ├── ProductivityChart.jsx  # Trend chart with moving averages
│   │   │   ├── PeakHoursChart.jsx     # Hourly heatmap
│   │   │   └── SummaryStats.jsx       # Statistics cards
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global styles
│   ├── index.html                # HTML template
│   ├── vite.config.js            # Vite configuration
│   └── package.json
├── schema.sql                    # PostgreSQL schema (run manually)
├── vercel.json                   # Vercel deployment config
├── .env.example                  # Environment variables template
├── package.json                  # Root dependencies
└── README.md                     # This file
```

## 🔌 API Endpoints

All endpoints return JSON and handle CORS automatically.

### Productivity Logs

**POST /api/logs**
```json
{
  "date": "2026-05-05",
  "total_hours": 6.5,
  "start_time": "09:00",
  "end_time": "17:00",
  "time_blocks": [
    { "start_time": "09:00", "end_time": "11:00", "productivity_score": 4.5 },
    { "start_time": "14:00", "end_time": "16:30", "productivity_score": 4.0 }
  ]
}
```
Response:
```json
{
  "success": true,
  "data": { "id": 1, "date": "2026-05-05", "total_hours": 6.5, "..." },
  "message": "Productivity log saved successfully"
}
```

**GET /api/logs/daily?start_date=2026-04-01&end_date=2026-05-05&limit=30**
```json
{
  "success": true,
  "count": 30,
  "data": [
    { "id": 1, "date": "2026-05-05", "total_hours": 6.5, "..." }
  ]
}
```

**GET /api/logs/weekly?start_date=2026-04-01&end_date=2026-05-05**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "week_start": "2026-05-05",
      "days_logged": 5,
      "total_hours": 32.5,
      "average_hours": "6.5",
      "max_hours": "7.0",
      "min_hours": "6.0"
    }
  ]
}
```

**GET /api/logs/monthly?start_date=2026-01-01**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "month_start": "2026-05-01",
      "days_logged": 20,
      "total_hours": 130,
      "average_hours": "6.5",
      "max_hours": "8.0",
      "min_hours": "5.0"
    }
  ]
}
```

### Analytics

**GET /api/analytics/moving-average?days=30**
```json
{
  "success": true,
  "data": {
    "raw_data": [{ "date": "2026-04-05", "total_hours": 6.5 }],
    "moving_average_3day": [{ "date": "2026-04-05", "value": 6.5, "raw": 6.5 }],
    "moving_average_7day": [{ "date": "2026-04-11", "value": 6.3, "raw": 6.5 }]
  }
}
```

**GET /api/analytics/peak-hours?days=60**
```json
{
  "success": true,
  "data": {
    "peak_hours": "09:00–10:00",
    "peak_score": 4.8,
    "hourly_breakdown": [
      { "hour": "00:00", "score": 0 },
      { "hour": "09:00", "score": 4.8 },
      { "hour": "10:00", "score": 4.5 }
    ],
    "total_time_blocks": 42
  }
}
```

## 🚀 Deployment: Step-by-Step Guide

### Prerequisites
- Node.js 18+ installed locally
- Git repository initialized
- GitHub account
- Neon PostgreSQL account (free)
- Vercel account (free)

### Step 1: Set Up Neon PostgreSQL Database

1. Go to [Neon Console](https://console.neon.tech)
2. Sign up or log in with GitHub
3. Click **"Create a new project"**
4. Choose your region (closest to your users)
5. Get your connection string from the dashboard:
   - It looks like: `postgresql://user:password@db.neon.tech/neon?sslmode=require`
6. Copy the full connection string (you'll need this for Vercel)

### Step 2: Initialize Database Schema

1. In Neon Console, open the **"SQL Editor"**
2. Copy the entire content of `schema.sql` from this project
3. Paste it into the Neon SQL Editor
4. Click **"Execute"**
5. Verify tables were created (`productivity_logs` and `time_blocks`)

### Step 3: Prepare Local Environment

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` with your Neon database URL:
   ```
   DATABASE_URL=postgresql://your_user:your_password@db.neon.tech/neon?sslmode=require
   ```

### Step 4: Install Dependencies Locally

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 5: Test Locally

```bash
# Start development server (frontend on 5173, backend API via proxy)
npm run dev:frontend

# In another terminal, test the API:
curl http://localhost:3000/api/logs/daily
```

### Step 6: Push to GitHub

```bash
git add .
git commit -m "Initial commit: Productivity Dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/your-repo-name.git
git push -u origin main
```

### Step 7: Deploy to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New Project"**
3. Select your GitHub repository
4. Configure project settings:
   - **Framework Preset**: Other
   - **Build Command**: `npm run build`
   - **Output Directory**: `frontend/dist`
   - **Install Command**: `npm install`
5. Add environment variable:
   - **Key**: `DATABASE_URL`
   - **Value**: (paste your Neon connection string)
6. Click **"Deploy"**
7. Wait for deployment to complete (2-3 minutes)

### Step 8: Access Your App

1. Vercel will provide a domain like: `https://your-project-name.vercel.app`
2. Visit the URL in your browser
3. Start logging productivity hours!

### Step 9: Configure Frontend API Base URL (Optional)

If you need to call the API from a different domain:

1. In Vercel Project Settings → Environment Variables
2. Add `REACT_APP_API_BASE` with your full domain:
   ```
   REACT_APP_API_BASE=https://your-project-name.vercel.app
   ```
3. Redeploy the project

## 🔐 Security Best Practices

- **Never commit `.env` files** - Always use `.env.example` as template
- **Enable SSL on Neon** - Already configured in `lib/db.js`
- **Use strong database passwords** - Neon generates secure passwords by default
- **Limit API access** - Consider adding rate limiting in future versions
- **Validate input** - Backend validates all inputs before database operations

## 🧪 Testing the API

### Test with cURL

```bash
# Add a productivity log
curl -X POST https://your-project.vercel.app/api/logs \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-05-05",
    "total_hours": 6.5,
    "time_blocks": [
      { "start_time": "09:00", "end_time": "12:00", "productivity_score": 4.5 }
    ]
  }'

# Get daily logs
curl https://your-project.vercel.app/api/logs/daily?limit=10

# Get moving averages
curl https://your-project.vercel.app/api/analytics/moving-average?days=30

# Get peak hours
curl https://your-project.vercel.app/api/analytics/peak-hours?days=60
```

### Test with Postman

1. Import the endpoints from the API section above
2. Set `BASE_URL` to your Vercel deployment
3. Test each endpoint with sample data

## 🛠️ Troubleshooting

### "Database connection failed"
- Check DATABASE_URL is set correctly in Vercel settings
- Verify Neon database is still active
- Check SSL certificate (should be automatic)

### "CORS error in browser"
- Vercel automatically handles CORS for same-domain calls
- Make sure frontend is using the same domain as API
- Check vercel.json routing is correct

### "Charts not loading"
- Open browser DevTools Console (F12)
- Check if /api/analytics/moving-average returns data
- Verify backend is running

### "API returns 405 Method Not Allowed"
- Check request method matches (GET vs POST)
- Verify endpoint path is correct
- Review API endpoint documentation above

## 📈 Future Enhancements

- User authentication (Google OAuth via Supabase)
- Multiple productivity categories/projects
- Weekly email reports
- Mobile app (React Native)
- Advanced analytics (ML-based predictions)
- Pomodoro timer integration
- Slack/Teams notifications

## 📝 License

MIT License - feel free to use this project for personal or commercial use.

## 🤝 Support

If you encounter issues:
1. Check the Troubleshooting section
2. Review Vercel Logs: Vercel Dashboard → Project → Deployments → Details
3. Check Neon database status: Neon Console → Project → Overview
4. Open an issue on GitHub with error details

---

**Happy tracking! Optimize your productivity with data-driven insights.** 📊✨
