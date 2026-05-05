# Quick Local Development Setup

This guide helps you run the Personal Productivity Analytics Dashboard locally.

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 12+ or access to Neon PostgreSQL ([Create free account](https://console.neon.tech))
- Git
- Code editor (VS Code recommended)

## Step 1: Clone & Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd "Personal Productivity Analytics Dashboard"

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

## Step 2: Set Up Database

### Option A: Use Neon (Recommended for Vercel compatibility)

1. Go to [Neon Console](https://console.neon.tech)
2. Create a new project
3. Copy your connection string
4. Create `.env.local` file in project root:
   ```
   DATABASE_URL=postgresql://your_user:your_password@db.neon.tech/neon?sslmode=require
   ```

### Option B: Use Local PostgreSQL

1. Install PostgreSQL locally
2. Create a database:
   ```bash
   createdb productivity_db
   ```
3. Create `.env.local`:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/productivity_db
   ```

## Step 3: Initialize Database Schema

### Using Neon SQL Editor:
1. Go to Neon Console
2. Open SQL Editor
3. Copy all SQL from `schema.sql`
4. Paste and execute

### Using Local PostgreSQL:
```bash
psql productivity_db < schema.sql
```

## Step 4: Run Locally

```bash
# Terminal 1: Start Frontend (Vite dev server on http://localhost:5173)
cd frontend
npm run dev

# Terminal 2: Start Backend API (on http://localhost:3000)
# From project root
node api/logs.js
```

Or use the combined command (requires concurrently):
```bash
npm run dev
```

## Step 5: Test

1. Open http://localhost:5173 in browser
2. Click "Log Your Productivity"
3. Enter today's date and 6.5 hours
4. Add a time block: 9:00-12:00
5. Click "Save Productivity Log"
6. Check the charts update

## Development Tips

### Frontend Development
- React components auto-reload on save
- Charts use Plotly.js (interactive, zoom, hover)
- CSS modules in each component folder
- Check browser console for errors (F12)

### Backend Development
- API functions in `/api` folder
- Analytics logic in `/lib/analytics.js`
- Database connection in `/lib/db.js`
- Add console.log() for debugging

### Adding New API Endpoint

1. Create new file in `/api/` folder:
   ```javascript
   module.exports = async (req, res) => {
     // Your code here
     res.json({ data: 'value' });
   };
   ```

2. Vercel automatically creates the route from filename
3. Test with curl or browser

### Debugging Database Queries

Add logging in `/lib/db.js`:
```javascript
console.log('Running query:', query, 'with params:', params);
```

## Common Issues

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

### Database Connection Failed
```bash
# Test connection locally
psql $DATABASE_URL

# Check .env.local file exists and is readable
cat .env.local
```

### npm install fails
```bash
# Clear cache and try again
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### React components not updating
1. Check browser console for errors (F12)
2. Restart Vite dev server
3. Clear browser cache (Ctrl+Shift+Delete)

## Useful Commands

```bash
# Format code with Prettier
cd frontend && npm run format

# Lint code
cd frontend && npm run lint

# Build for production
npm run build

# Test API endpoint
curl http://localhost:3000/api/logs/daily

# View database
psql $DATABASE_URL
# Then: SELECT * FROM productivity_logs;
```

## Next Steps

1. **Add More Data**: Use the form to log productivity over a week
2. **Customize Charts**: Edit `/frontend/src/components/ProductivityChart.jsx`
3. **Deploy**: Follow README.md deployment section for Vercel

## Need Help?

- Check README.md for API documentation
- Review error messages in browser console (F12)
- Check backend logs in terminal
- Check database logs with `psql`

Happy developing! 🚀
