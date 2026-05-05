# QUICK START GUIDE

Get the Personal Productivity Analytics Dashboard running in **5 minutes**.

## Fastest Path to Production

### 1️⃣ **Get Database URL (2 min)**

1. Go to [console.neon.tech](https://console.neon.tech)
2. Sign up with GitHub
3. Create project → copy connection string
4. Run SQL:
   ```sql
   CREATE TABLE IF NOT EXISTS productivity_logs (
     id SERIAL PRIMARY KEY,
     date DATE NOT NULL,
     total_hours FLOAT NOT NULL,
     start_time TIME,
     end_time TIME,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     UNIQUE(date)
   );

   CREATE TABLE IF NOT EXISTS time_blocks (
     id SERIAL PRIMARY KEY,
     log_id INTEGER NOT NULL REFERENCES productivity_logs(id) ON DELETE CASCADE,
     start_time TIME NOT NULL,
     end_time TIME NOT NULL,
     productivity_score FLOAT DEFAULT 1.0,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   CREATE INDEX idx_productivity_logs_date ON productivity_logs(date);
   CREATE INDEX idx_time_blocks_log_id ON time_blocks(log_id);
   ```

### 2️⃣ **Connect to Vercel (2 min)**

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Import this project
4. Add env variable `DATABASE_URL` → paste connection string
5. Deploy

### 3️⃣ **Start Using (1 min)**

1. Visit your Vercel URL
2. Log productivity hours
3. See analytics!

---

## Local Development (Optional)

```bash
# Clone repo
git clone <your-repo>
cd project

# Install
npm install
cd frontend && npm install && cd ..

# Setup .env.local
echo "DATABASE_URL=<your-neon-url>" > .env.local

# Run frontend
cd frontend && npm run dev

# That's it! Frontend runs on http://localhost:5173
```

---

## What You Get

✅ **Form** - Log daily productivity + time blocks  
✅ **Database** - PostgreSQL via Neon (free tier sufficient)  
✅ **Analytics** - Moving averages, peak hours detection  
✅ **Charts** - Interactive Plotly visualizations  
✅ **API** - 6 endpoints for full data access  
✅ **Deployed** - Live on Vercel in minutes  

---

## Project Structure

```
├── api/                    # Vercel serverless functions
│   ├── logs.js            # POST new log
│   ├── logs/daily.js      # GET daily
│   ├── logs/weekly.js     # GET weekly
│   ├── logs/monthly.js    # GET monthly
│   └── analytics/
│       ├── moving-average.js
│       └── peak-hours.js
├── frontend/              # React app
│   ├── src/components/    # LogForm, Charts, Stats
│   └── index.html
├── lib/                   # Database & analytics
│   ├── db.js
│   └── analytics.js
├── schema.sql            # Table definitions
├── vercel.json           # Deployment config
└── README.md             # Full documentation
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Connection refused" | Check DATABASE_URL in Vercel settings |
| "Charts empty" | Wait 60s for API to respond, check logs |
| "CORS error" | It's on same domain, should work automatically |
| "Build failed" | Check Vercel Logs tab for exact error |

---

## Next Steps

1. **Add Data** - Use form daily for 1 week
2. **Customize** - Edit component colors, add features
3. **Share** - Send your Vercel URL to friends
4. **Scale** - Add user auth, multiple projects, etc.

---

**Ready?** → Deploy now at [vercel.com](https://vercel.com)

For detailed setup: See **README.md**  
For API details: See **API_REFERENCE.md**  
For local dev: See **LOCAL_SETUP.md**
