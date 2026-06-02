# Bob Workshop Feedback App

A lightweight, serverless feedback collection application for the Bob workshop at the i-UG i-Power event. Built for quick deployment on IBM Cloud using Code Engine and Cloudant NoSQL database.

## Features

- ✨ **Simple Feedback Form**: 1-5 star rating with optional comments
- 📊 **Real-time Dashboard**: View feedback statistics and responses live
- 📥 **Export Capabilities**: Download feedback as CSV or JSON
- 🔒 **Secure Admin Access**: Password-protected dashboard
- 🚀 **Serverless Architecture**: Auto-scaling with IBM Cloud Code Engine
- 💰 **Cost Effective**: Runs entirely on IBM Cloud free tier
- 📱 **Mobile Responsive**: Works on all devices

## Architecture

- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript (no build process)
- **Backend**: Node.js + Express.js
- **Database**: IBM Cloudant NoSQL
- **Hosting**: IBM Cloud Code Engine

## Prerequisites

- IBM Cloud account ([Sign up here](https://cloud.ibm.com/registration))
- IBM Cloud CLI ([Install guide](https://cloud.ibm.com/docs/cli))
- Node.js 18+ (for local development)

## Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd feedback
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up IBM Cloud Services

#### Create Cloudant Database

```bash
# Login to IBM Cloud
ibmcloud login

# Create Cloudant instance (Lite plan - free)
ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south

# Create service credentials
ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db

# Get credentials (save the URL and apikey)
ibmcloud resource service-key feedback-db-key
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
CLOUDANT_URL=https://your-account.cloudantnosqldb.appdomain.cloud
CLOUDANT_APIKEY=your-api-key-here
DB_NAME=feedback
ADMIN_PASSWORD=your-secure-password
SESSION_ID=bob-workshop-ipower-2026
PORT=3000
NODE_ENV=production
```

### 5. Run Locally

```bash
npm start
```

Visit:
- Public form: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin

## Deploy to IBM Cloud Code Engine

### Option 1: Deploy from Source (Recommended)

```bash
# Create Code Engine project
ibmcloud ce project create --name feedback-app --select

# Deploy application
ibmcloud ce application create --name feedback-api \
  --build-source . \
  --strategy buildpacks \
  --port 3000 \
  --min-scale 0 \
  --max-scale 2 \
  --cpu 0.25 \
  --memory 0.5G \
  --env CLOUDANT_URL=<your-cloudant-url> \
  --env CLOUDANT_APIKEY=<your-api-key> \
  --env DB_NAME=feedback \
  --env ADMIN_PASSWORD=<your-secure-password> \
  --env SESSION_ID=bob-workshop-ipower-2026 \
  --env NODE_ENV=production

# Get the application URL
ibmcloud ce application get --name feedback-api
```

### Option 2: Deploy from Container

```bash
# Build and push container
docker build -t us.icr.io/<namespace>/feedback-app:latest .
docker push us.icr.io/<namespace>/feedback-app:latest

# Deploy
ibmcloud ce application create --name feedback-api \
  --image us.icr.io/<namespace>/feedback-app:latest \
  --registry-secret icr-secret \
  --port 3000 \
  --min-scale 0 \
  --max-scale 2 \
  --env CLOUDANT_URL=<your-cloudant-url> \
  --env CLOUDANT_APIKEY=<your-api-key> \
  --env DB_NAME=feedback \
  --env ADMIN_PASSWORD=<your-secure-password> \
  --env SESSION_ID=bob-workshop-ipower-2026
```

### Option 3: One-Click Deploy

Use the IBM Cloud CLI to deploy everything at once:

```bash
# Run the deployment script
chmod +x deploy.sh
./deploy.sh
```

## API Endpoints

### Public Endpoints

- `GET /` - Feedback form
- `POST /api/feedback` - Submit feedback (rate limited)
- `GET /api/health` - Health check

### Admin Endpoints (require password)

- `GET /admin` - Admin dashboard
- `GET /api/feedback` - Get all feedback
- `GET /api/feedback/stats` - Get statistics
- `GET /api/feedback/export/csv` - Export as CSV
- `GET /api/feedback/export/json` - Export as JSON

## Usage

### Submitting Feedback

1. Navigate to the public URL
2. Select a rating (1-5 stars)
3. Optionally add a comment
4. Click "Submit Feedback"

### Viewing Dashboard

1. Navigate to `/admin`
2. Enter the admin password
3. View real-time statistics and feedback
4. Export data as needed

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `CLOUDANT_URL` | Cloudant database URL | Required |
| `CLOUDANT_APIKEY` | Cloudant API key | Required |
| `DB_NAME` | Database name | `feedback` |
| `ADMIN_PASSWORD` | Admin dashboard password | Required |
| `SESSION_ID` | Session identifier | `bob-workshop-ipower-2026` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `production` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `3600000` (1 hour) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `5` |

### Rate Limiting

By default, the app limits feedback submissions to 5 per hour per IP address. Adjust in `.env`:

```env
RATE_LIMIT_WINDOW_MS=3600000  # 1 hour in milliseconds
RATE_LIMIT_MAX_REQUESTS=5     # 5 submissions per hour
```

## Security

- Admin dashboard protected by password
- Rate limiting on feedback submission
- Input validation and sanitization
- HTTPS enforced (automatic with Code Engine)
- Helmet.js security headers
- CORS enabled for API access

## Cost Estimation

### Free Tier (Sufficient for Event)

- **Code Engine**: 100,000 vCPU-seconds/month free
- **Cloudant**: 1GB storage, 20 reads/sec, 10 writes/sec free
- **Estimated Usage**: ~1,000 vCPU-seconds for event
- **Total Cost**: $0

### Beyond Free Tier

- Code Engine: ~$0.00002400/vCPU-second
- Cloudant: $0.25/GB storage + $0.015/100 reads
- Estimated for 1000 responses: **< $5/month**

## Monitoring

### Code Engine Monitoring

```bash
# View application logs
ibmcloud ce application logs --name feedback-api

# View application events
ibmcloud ce application events --name feedback-api

# Get application status
ibmcloud ce application get --name feedback-api
```

### Health Check

Visit `/api/health` to check application and database status:

```json
{
  "status": "ok",
  "timestamp": "2026-06-02T10:00:00.000Z",
  "database": {
    "status": "healthy",
    "database": "feedback"
  }
}
```

## Troubleshooting

### Database Connection Issues

```bash
# Verify Cloudant credentials
ibmcloud resource service-key feedback-db-key

# Test database connection
curl -X GET "$CLOUDANT_URL/_all_dbs" -H "Authorization: Bearer $CLOUDANT_APIKEY"
```

### Application Not Starting

```bash
# Check application logs
ibmcloud ce application logs --name feedback-api --tail 100

# Verify environment variables
ibmcloud ce application get --name feedback-api
```

### Rate Limit Issues

If legitimate users are being rate-limited, increase the limits in environment variables:

```bash
ibmcloud ce application update --name feedback-api \
  --env RATE_LIMIT_MAX_REQUESTS=10
```

## Development

### Local Development

```bash
# Install dependencies
npm install

# Run in development mode with auto-reload
npm run dev

# Run in production mode
npm start
```

### Testing

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test feedback submission
curl -X POST http://localhost:3000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"rating": 5, "comment": "Great workshop!"}'

# Test admin endpoints (replace PASSWORD)
curl http://localhost:3000/api/feedback/stats \
  -H "X-Admin-Password: PASSWORD"
```

## Project Structure

```
feedback/
├── public/              # Frontend files
│   ├── index.html      # Public feedback form
│   └── admin.html      # Admin dashboard
├── src/                # Backend source
│   └── db.js          # Database service layer
├── server.js          # Express server
├── package.json       # Dependencies
├── Dockerfile         # Container configuration
├── .env.example       # Environment template
├── .gitignore        # Git ignore rules
├── ARCHITECTURE.md   # Architecture documentation
└── README.md         # This file
```

## Support

For issues or questions:
1. Check the [Architecture Documentation](ARCHITECTURE.md)
2. Review IBM Cloud Code Engine [documentation](https://cloud.ibm.com/docs/codeengine)
3. Check Cloudant [documentation](https://cloud.ibm.com/docs/Cloudant)

## License

MIT License - See LICENSE file for details

## Acknowledgments

Built for the Bob workshop at the i-UG i-Power event using IBM Cloud services.