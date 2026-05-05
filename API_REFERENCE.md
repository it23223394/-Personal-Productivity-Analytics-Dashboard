# API Quick Reference

Quick reference for all API endpoints and usage examples.

## Base URL
- Local: `http://localhost:3000`
- Production: `https://your-project.vercel.app`

## Data Endpoints

### POST /api/logs
**Create/Update a productivity log**

```bash
curl -X POST http://localhost:3000/api/logs \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-05-05",
    "total_hours": 6.5,
    "start_time": "09:00",
    "end_time": "17:30",
    "time_blocks": [
      {
        "start_time": "09:00",
        "end_time": "12:00",
        "productivity_score": 4.5
      },
      {
        "start_time": "14:00",
        "end_time": "17:30",
        "productivity_score": 4.0
      }
    ]
  }'
```

**Parameters:**
- `date` (required): YYYY-MM-DD format
- `total_hours` (required): Float, 0-24
- `start_time` (optional): HH:MM format
- `end_time` (optional): HH:MM format
- `time_blocks` (optional): Array of hourly blocks

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "date": "2026-05-05",
    "total_hours": 6.5,
    "start_time": "09:00",
    "end_time": "17:30"
  },
  "message": "Productivity log saved successfully"
}
```

---

### GET /api/logs/daily
**Fetch daily productivity logs**

```bash
# Fetch last 30 logs
curl "http://localhost:3000/api/logs/daily?limit=30"

# Fetch logs between dates
curl "http://localhost:3000/api/logs/daily?start_date=2026-04-01&end_date=2026-05-05&limit=60"
```

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD
- `limit` (optional): 1-1000, default 30

**Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "date": "2026-05-05",
      "total_hours": 6.5,
      "start_time": "09:00",
      "end_time": "17:30",
      "created_at": "2026-05-05T14:30:00.000Z"
    }
  ]
}
```

---

### GET /api/logs/weekly
**Fetch weekly summaries**

```bash
# Last 8 weeks
curl "http://localhost:3000/api/logs/weekly"

# Custom date range
curl "http://localhost:3000/api/logs/weekly?start_date=2026-01-01&end_date=2026-05-05"
```

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

**Response (200 OK):**
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "week_start": "2026-05-05",
      "days_logged": 5,
      "total_hours": 32.5,
      "average_hours": "6.5",
      "max_hours": "7.5",
      "min_hours": "5.5"
    }
  ]
}
```

---

### GET /api/logs/monthly
**Fetch monthly summaries**

```bash
# All months with data
curl "http://localhost:3000/api/logs/monthly"

# Custom date range
curl "http://localhost:3000/api/logs/monthly?start_date=2026-01-01&end_date=2026-05-05"
```

**Query Parameters:**
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

**Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "month_start": "2026-05-01",
      "days_logged": 20,
      "total_hours": 130.0,
      "average_hours": "6.5",
      "max_hours": "8.0",
      "min_hours": "5.0"
    }
  ]
}
```

---

## Analytics Endpoints

### GET /api/analytics/moving-average
**Calculate moving averages for trend analysis**

```bash
# Last 30 days
curl "http://localhost:3000/api/analytics/moving-average?days=30"

# Last 60 days
curl "http://localhost:3000/api/analytics/moving-average?days=60"

# Custom date range
curl "http://localhost:3000/api/analytics/moving-average?start_date=2026-04-01&end_date=2026-05-05"
```

**Query Parameters:**
- `days` (optional): 1-365, default 30
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "raw_data": [
      { "date": "2026-04-05", "total_hours": 6.5 },
      { "date": "2026-04-06", "total_hours": 7.0 }
    ],
    "moving_average_3day": [
      { "date": "2026-04-05", "value": 6.5, "raw": 6.5 },
      { "date": "2026-04-06", "value": 6.75, "raw": 7.0 }
    ],
    "moving_average_7day": [
      { "date": "2026-04-11", "value": 6.45, "raw": 6.3 }
    ]
  }
}
```

---

### GET /api/analytics/peak-hours
**Detect peak productivity hours**

```bash
# Analyze last 60 days
curl "http://localhost:3000/api/analytics/peak-hours?days=60"

# Analyze last 30 days
curl "http://localhost:3000/api/analytics/peak-hours?days=30"

# Custom date range
curl "http://localhost:3000/api/analytics/peak-hours?start_date=2026-04-01&end_date=2026-05-05"
```

**Query Parameters:**
- `days` (optional): 1-365, default 30
- `start_date` (optional): YYYY-MM-DD
- `end_date` (optional): YYYY-MM-DD

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "peak_hours": "09:00–10:00",
    "peak_score": 4.8,
    "hourly_breakdown": [
      { "hour": "00:00", "score": 0 },
      { "hour": "01:00", "score": 0 },
      { "hour": "09:00", "score": 4.8 },
      { "hour": "10:00", "score": 4.5 }
    ],
    "total_time_blocks": 42
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "date and total_hours are required"
}
```

### 405 Method Not Allowed
```json
{
  "error": "Method not allowed"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to save productivity log"
}
```

---

## Testing with Postman

1. Download [Postman](https://www.postman.com/)
2. Create new Collection: "Productivity Dashboard"
3. Add requests for each endpoint
4. Set `BASE_URL` environment variable
5. Use `{{BASE_URL}}/api/logs` in requests
6. Test with sample data

---

## Rate Limiting (Future)

Currently no rate limiting. Production deployment should consider:
- 100 requests per minute per IP
- 1000 requests per day per user (with auth)

---

## Testing Scripts

### Shell Script for Testing
```bash
#!/bin/bash
BASE_URL="http://localhost:3000"

echo "Testing POST /api/logs..."
curl -X POST $BASE_URL/api/logs \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-05-05","total_hours":6.5}'

echo -e "\n\nTesting GET /api/logs/daily..."
curl $BASE_URL/api/logs/daily

echo -e "\n\nTesting GET /api/analytics/moving-average..."
curl "$BASE_URL/api/analytics/moving-average?days=30"
```

Save as `test-api.sh` and run: `bash test-api.sh`

---

**Last Updated:** 2026-05-05
**API Version:** 1.0.0
**Status:** Production Ready
