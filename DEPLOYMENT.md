# Deployment Guide - Bob Workshop Feedback App

This guide provides step-by-step instructions for deploying the feedback app to IBM Cloud.

## Prerequisites

Before you begin, ensure you have:

1. ✅ IBM Cloud account ([Sign up here](https://cloud.ibm.com/registration))
2. ✅ IBM Cloud CLI installed ([Installation guide](https://cloud.ibm.com/docs/cli))
3. ✅ Git installed (for cloning the repository)

## Step 1: Set Up IBM Cloud Services

### 1.1 Login to IBM Cloud

```bash
ibmcloud login
```

If you have multiple accounts, select the appropriate one.

### 1.2 Create Cloudant Database

```bash
# Create Cloudant instance (Lite plan - FREE)
ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south

# Verify creation
ibmcloud resource service-instance feedback-db
```

### 1.3 Create Service Credentials

```bash
# Create credentials with Manager role
ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db

# View credentials (save these!)
ibmcloud resource service-key feedback-db-key
```

**Save the following from the output:**
- `url` - Your Cloudant URL
- `apikey` - Your Cloudant API key

Example output:
```json
{
  "apikey": "abc123...",
  "host": "xyz-bluemix.cloudantnosqldb.appdomain.cloud",
  "url": "https://xyz-bluemix.cloudantnosqldb.appdomain.cloud",
  ...
}
```

## Step 2: Prepare the Application

### 2.1 Clone the Repository

```bash
git clone <your-repo-url>
cd feedback
```

### 2.2 Test Locally (Optional but Recommended)

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# CLOUDANT_URL=https://your-account.cloudantnosqldb.appdomain.cloud
# CLOUDANT_APIKEY=your-api-key
# ADMIN_PASSWORD=your-secure-password

# Start the server
npm start
```

Visit http://localhost:3000 to test the application.

## Step 3: Deploy to IBM Cloud Code Engine

### Option A: Automated Deployment (Recommended)

Use the provided deployment script:

```bash
# Make script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

The script will prompt you for:
- Cloudant URL
- Cloudant API Key
- Admin Password
- Session ID (optional, defaults to "bob-workshop-ipower-2026")

### Option B: Manual Deployment

#### 3.1 Create Code Engine Project

```bash
# Create project
ibmcloud ce project create --name feedback-app --select

# Verify project
ibmcloud ce project current
```

#### 3.2 Deploy Application

```bash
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
  --env NODE_ENV=production \
  --wait
```

**Replace the following:**
- `<your-cloudant-url>` - From Step 1.3
- `<your-api-key>` - From Step 1.3
- `<your-secure-password>` - Choose a strong password

#### 3.3 Get Application URL

```bash
ibmcloud ce application get --name feedback-api
```

Look for the `URL` field in the output.

## Step 4: Verify Deployment

### 4.1 Test Health Endpoint

```bash
curl https://your-app-url.appdomain.cloud/api/health
```

Expected response:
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

### 4.2 Test Feedback Form

1. Open your browser
2. Navigate to: `https://your-app-url.appdomain.cloud`
3. Submit a test feedback
4. Verify success message

### 4.3 Test Admin Dashboard

1. Navigate to: `https://your-app-url.appdomain.cloud/admin`
2. Enter your admin password
3. Verify you can see the test feedback

## Step 5: Configure for Production

### 5.1 Update Environment Variables (if needed)

```bash
# Update admin password
ibmcloud ce application update --name feedback-api \
  --env ADMIN_PASSWORD=new-secure-password

# Update session ID
ibmcloud ce application update --name feedback-api \
  --env SESSION_ID=bob-workshop-june-2026

# Adjust rate limiting
ibmcloud ce application update --name feedback-api \
  --env RATE_LIMIT_MAX_REQUESTS=10
```

### 5.2 Scale Application (if needed)

```bash
# Increase max scale for high traffic
ibmcloud ce application update --name feedback-api \
  --max-scale 5

# Set minimum scale to keep app warm
ibmcloud ce application update --name feedback-api \
  --min-scale 1
```

### 5.3 Custom Domain (Optional)

```bash
# Add custom domain
ibmcloud ce application update --name feedback-api \
  --domain feedback.yourdomain.com
```

## Step 6: Share with Attendees

### 6.1 Create QR Code

Use a QR code generator to create a code for your app URL:
- https://www.qr-code-generator.com/
- https://www.qrcode-monkey.com/

### 6.2 Share URL

Share the public URL with attendees:
```
https://your-app-url.appdomain.cloud
```

### 6.3 Admin Access

Keep the admin URL and password secure:
```
URL: https://your-app-url.appdomain.cloud/admin
Password: <your-admin-password>
```

## Monitoring and Maintenance

### View Application Logs

```bash
# View recent logs
ibmcloud ce application logs --name feedback-api

# Follow logs in real-time
ibmcloud ce application logs --name feedback-api --follow

# View last 100 lines
ibmcloud ce application logs --name feedback-api --tail 100
```

### View Application Status

```bash
# Get application details
ibmcloud ce application get --name feedback-api

# List all applications
ibmcloud ce application list
```

### View Application Events

```bash
ibmcloud ce application events --name feedback-api
```

### Monitor Database

```bash
# View database info
ibmcloud resource service-instance feedback-db

# Access Cloudant dashboard
# Go to: https://cloud.ibm.com/resources
# Click on "feedback-db"
# Click "Launch Dashboard"
```

## Troubleshooting

### Application Won't Start

1. Check logs:
   ```bash
   ibmcloud ce application logs --name feedback-api --tail 100
   ```

2. Verify environment variables:
   ```bash
   ibmcloud ce application get --name feedback-api
   ```

3. Test Cloudant connection:
   ```bash
   curl -X GET "$CLOUDANT_URL/_all_dbs" \
     -H "Authorization: Bearer $CLOUDANT_APIKEY"
   ```

### Database Connection Errors

1. Verify Cloudant credentials:
   ```bash
   ibmcloud resource service-key feedback-db-key
   ```

2. Check if database exists:
   - Login to Cloudant dashboard
   - Verify "feedback" database exists
   - Check for any error messages

3. Recreate service key if needed:
   ```bash
   ibmcloud resource service-key-delete feedback-db-key -f
   ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db
   ```

### Rate Limiting Issues

If users report being blocked:

```bash
# Increase rate limit
ibmcloud ce application update --name feedback-api \
  --env RATE_LIMIT_MAX_REQUESTS=10 \
  --env RATE_LIMIT_WINDOW_MS=3600000
```

### Application Running Slow

1. Check current scale:
   ```bash
   ibmcloud ce application get --name feedback-api
   ```

2. Increase resources:
   ```bash
   ibmcloud ce application update --name feedback-api \
     --cpu 0.5 \
     --memory 1G \
     --max-scale 5
   ```

## Post-Event Cleanup

### Export Feedback Data

Before deleting, export all feedback:

1. Login to admin dashboard
2. Click "Export CSV" and "Export JSON"
3. Save files to your computer

Or use API:
```bash
# Export CSV
curl -H "X-Admin-Password: your-password" \
  https://your-app-url.appdomain.cloud/api/feedback/export/csv \
  -o feedback.csv

# Export JSON
curl -H "X-Admin-Password: your-password" \
  https://your-app-url.appdomain.cloud/api/feedback/export/json \
  -o feedback.json
```

### Keep Application Running

If you want to keep the app for future events:

```bash
# Scale down to minimum
ibmcloud ce application update --name feedback-api \
  --min-scale 0 \
  --max-scale 1
```

### Delete Application

If you're done with the app:

```bash
# Delete application
ibmcloud ce application delete --name feedback-api --force

# Delete project (optional)
ibmcloud ce project delete --name feedback-app --force

# Delete Cloudant instance (optional - will delete all data!)
ibmcloud resource service-instance-delete feedback-db --force
```

## Cost Management

### Monitor Usage

```bash
# View Code Engine usage
ibmcloud ce project get --name feedback-app

# View Cloudant usage
# Go to: https://cloud.ibm.com/resources
# Click on "feedback-db"
# View "Usage" tab
```

### Stay Within Free Tier

The application is designed to run within free tier limits:

- **Code Engine**: 100,000 vCPU-seconds/month
- **Cloudant**: 1GB storage, 20 reads/sec, 10 writes/sec

For a typical workshop (50-100 attendees):
- Estimated usage: ~1,000 vCPU-seconds
- Database size: ~50KB
- **Total cost: $0**

## Security Best Practices

1. **Use Strong Admin Password**
   - Minimum 12 characters
   - Mix of letters, numbers, symbols
   - Don't share publicly

2. **Rotate Credentials Regularly**
   ```bash
   # Create new service key
   ibmcloud resource service-key-create feedback-db-key-2 Manager --instance-name feedback-db
   
   # Update application
   ibmcloud ce application update --name feedback-api \
     --env CLOUDANT_APIKEY=new-api-key
   
   # Delete old key
   ibmcloud resource service-key-delete feedback-db-key -f
   ```

3. **Monitor Access Logs**
   ```bash
   ibmcloud ce application logs --name feedback-api | grep admin
   ```

4. **Limit Access by IP (Optional)**
   - Use IBM Cloud Security Groups
   - Restrict admin dashboard to specific IPs

## Support

For issues during deployment:

1. Check [README.md](README.md) for general information
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
3. Consult [IBM Cloud Code Engine docs](https://cloud.ibm.com/docs/codeengine)
4. Check [Cloudant documentation](https://cloud.ibm.com/docs/Cloudant)

## Quick Reference

### Useful Commands

```bash
# View application URL
ibmcloud ce application get --name feedback-api | grep URL

# View logs
ibmcloud ce application logs --name feedback-api --tail 50

# Update environment variable
ibmcloud ce application update --name feedback-api --env KEY=VALUE

# Restart application
ibmcloud ce application update --name feedback-api --force

# Scale application
ibmcloud ce application update --name feedback-api --max-scale 5

# Delete application
ibmcloud ce application delete --name feedback-api
```

### Important URLs

- IBM Cloud Console: https://cloud.ibm.com
- Code Engine Dashboard: https://cloud.ibm.com/codeengine/projects
- Cloudant Dashboard: https://cloud.ibm.com/resources
- IBM Cloud CLI Docs: https://cloud.ibm.com/docs/cli

---

**Ready to deploy?** Run `./deploy.sh` to get started! 🚀