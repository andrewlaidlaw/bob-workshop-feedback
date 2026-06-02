# Bob Workshop Feedback App - Architecture Plan

## Overview
A lightweight, serverless feedback collection app for the i-UG i-Power event, optimized for quick deployment on IBM Cloud using built-in services.

## Requirements Summary
- **Feedback Type**: Simple 1-5 star rating with optional text comments
- **Privacy**: Anonymous feedback (no attendee tracking)
- **Features**: Real-time dashboard + export capabilities (CSV/JSON)
- **Deployment**: IBM Cloud with minimal setup

## Recommended Architecture

### Architecture Diagram

```mermaid
graph TB
    A[Attendee Browser] -->|Submit Feedback| B[IBM Cloud Code Engine]
    B -->|Store| C[IBM Cloudant NoSQL DB]
    D[Admin Browser] -->|View Dashboard| B
    B -->|Retrieve| C
    D -->|Export Data| B
    
    subgraph "IBM Cloud"
        B
        C
    end
    
    style A fill:#e1f5ff
    style D fill:#fff4e1
    style B fill:#c8e6c9
    style C fill:#ffccbc
```

### Technology Stack

#### 1. **Frontend** (Single Page Application)
- **Technology**: HTML5 + CSS3 + Vanilla JavaScript
- **Why**: No build process needed, fast deployment, works everywhere
- **Components**:
  - Public feedback form (`/index.html`)
  - Admin dashboard (`/admin.html`)
  - Shared styles and utilities

#### 2. **Backend** (Serverless API)
- **Service**: IBM Cloud Code Engine
- **Runtime**: Node.js (Express.js)
- **Why**: 
  - Serverless - pay only for usage
  - Auto-scaling
  - Built-in HTTPS
  - Easy deployment from Git or container
  - No infrastructure management

#### 3. **Database**
- **Service**: IBM Cloudant (NoSQL)
- **Why**:
  - Fully managed
  - Built-in replication and backup
  - RESTful API
  - Free tier available (1GB storage, 20 lookups/sec)
  - Perfect for simple document storage
  - Real-time change feeds for live updates

#### 4. **Alternative Database Option**
- **Service**: IBM Cloud Databases for PostgreSQL (Lite plan)
- **Why**: If you prefer SQL and need more complex queries
- **Trade-off**: Slightly more complex setup vs Cloudant

## Detailed Component Design

### Database Schema (Cloudant)

```json
{
  "_id": "auto-generated-uuid",
  "_rev": "cloudant-revision",
  "rating": 5,
  "comment": "Great workshop! Learned a lot about Bob.",
  "timestamp": "2026-06-02T10:30:00.000Z",
  "sessionId": "bob-workshop-ipower-2026",
  "metadata": {
    "userAgent": "Mozilla/5.0...",
    "submittedFrom": "mobile"
  }
}
```

**Cloudant Indexes**:
- Primary index on `timestamp` (for sorting)
- Index on `sessionId` (for filtering by event)
- Index on `rating` (for analytics)

### API Endpoints

```
POST   /api/feedback          - Submit new feedback
GET    /api/feedback          - Get all feedback (admin only)
GET    /api/feedback/stats    - Get aggregated statistics
GET    /api/feedback/export   - Export as CSV or JSON
GET    /api/health            - Health check endpoint
```

### Frontend Pages

#### 1. Public Feedback Form (`/index.html`)
```
┌─────────────────────────────────┐
│   Bob Workshop Feedback         │
├─────────────────────────────────┤
│                                 │
│   How would you rate this       │
│   workshop?                     │
│                                 │
│   ★ ★ ★ ★ ★                     │
│   (Interactive star rating)     │
│                                 │
│   Additional Comments:          │
│   ┌───────────────────────┐    │
│   │                       │    │
│   │  (Optional textarea)  │    │
│   │                       │    │
│   └───────────────────────┘    │
│                                 │
│        [Submit Feedback]        │
│                                 │
└─────────────────────────────────┘
```

**Features**:
- Large, touch-friendly star rating
- Optional comment field
- Success/error messages
- Mobile-responsive design
- Offline detection

#### 2. Admin Dashboard (`/admin.html`)
```
┌─────────────────────────────────────────┐
│   Bob Workshop - Feedback Dashboard    │
├─────────────────────────────────────────┤
│                                         │
│   Statistics:                           │
│   ┌─────────────────────────────────┐  │
│   │ Total Responses: 42             │  │
│   │ Average Rating: 4.5 ★           │  │
│   │ 5★: ████████████ 20             │  │
│   │ 4★: ██████ 12                   │  │
│   │ 3★: ███ 6                       │  │
│   │ 2★: ██ 3                        │  │
│   │ 1★: █ 1                         │  │
│   └─────────────────────────────────┘  │
│                                         │
│   [Export CSV] [Export JSON] [Refresh] │
│                                         │
│   Recent Feedback:                      │
│   ┌─────────────────────────────────┐  │
│   │ ★★★★★ - "Excellent session!"   │  │
│   │ 2 minutes ago                   │  │
│   ├─────────────────────────────────┤  │
│   │ ★★★★☆ - "Very informative"     │  │
│   │ 5 minutes ago                   │  │
│   └─────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

**Features**:
- Real-time statistics
- Rating distribution chart
- Recent feedback list (auto-refreshing)
- Export buttons
- Simple password protection

## Deployment Strategy

### Option 1: Code Engine with Source Code (Recommended)
**Fastest deployment path**

1. **Setup Cloudant**:
   ```bash
   ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south
   ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db
   ```

2. **Deploy to Code Engine**:
   ```bash
   ibmcloud ce project create --name feedback-app
   ibmcloud ce application create --name feedback-api \
     --build-source . \
     --strategy buildpacks \
     --port 3000 \
     --min-scale 0 \
     --max-scale 2 \
     --env CLOUDANT_URL=<from-service-key> \
     --env ADMIN_PASSWORD=<your-secure-password>
   ```

3. **Access the app**:
   - Code Engine provides a public URL automatically
   - Example: `https://feedback-api.xyz123.us-south.codeengine.appdomain.cloud`

### Option 2: Code Engine with Container
**More control over dependencies**

1. Build and push container:
   ```bash
   docker build -t us.icr.io/<namespace>/feedback-app:latest .
   docker push us.icr.io/<namespace>/feedback-app:latest
   ```

2. Deploy:
   ```bash
   ibmcloud ce application create --name feedback-api \
     --image us.icr.io/<namespace>/feedback-app:latest \
     --registry-secret icr-secret
   ```

### Option 3: Cloud Foundry (Alternative)
**If you prefer traditional PaaS**

```bash
ibmcloud cf push feedback-app --no-start
ibmcloud cf bind-service feedback-app feedback-db
ibmcloud cf start feedback-app
```

## Cost Estimation (IBM Cloud)

### Free Tier Usage (Sufficient for event):
- **Code Engine**: 
  - Free tier: 100,000 vCPU-seconds/month
  - Estimated usage: ~1,000 vCPU-seconds for event
  - **Cost: $0**

- **Cloudant**:
  - Free tier: 1GB storage, 20 reads/sec, 10 writes/sec
  - Estimated: 100-200 feedback entries (~50KB total)
  - **Cost: $0**

- **Total Monthly Cost**: **$0** (within free tier)

### If exceeding free tier:
- Code Engine: ~$0.00002400/vCPU-second
- Cloudant: $0.25/GB storage + $0.015/100 reads
- Estimated for 1000 responses: **< $5/month**

## Security Considerations

1. **Admin Dashboard Protection**:
   - Simple password authentication
   - Environment variable for password
   - Consider adding IP whitelist for production

2. **Rate Limiting**:
   - Implement basic rate limiting (e.g., 5 submissions per IP per hour)
   - Prevents spam/abuse

3. **Input Validation**:
   - Sanitize all text inputs
   - Validate rating values (1-5 only)
   - Limit comment length (e.g., 500 characters)

4. **HTTPS**:
   - Code Engine provides HTTPS by default
   - No certificate management needed

## Scalability

- **Code Engine auto-scaling**: 0-2 instances (configurable)
- **Cloudant**: Handles 20 reads/sec on free tier
- **Expected load**: 50-100 attendees submitting over 1-2 hours
- **Verdict**: Architecture easily handles expected load with room to spare

## Development Timeline

Estimated time to build and deploy:

1. **Setup IBM Cloud services**: 30 minutes
2. **Backend API development**: 2-3 hours
3. **Frontend form**: 1-2 hours
4. **Admin dashboard**: 2-3 hours
5. **Testing and deployment**: 1 hour
6. **Total**: **6-9 hours** for complete solution

## Quick Start Alternative

For even faster deployment, consider:
- **IBM Cloud App ID** for authentication (if needed later)
- **Static website hosting** on Code Engine for frontend
- **Pre-built templates** from IBM Cloud catalog

## Monitoring and Maintenance

1. **Code Engine Monitoring**:
   - Built-in metrics dashboard
   - View request counts, response times, errors

2. **Cloudant Monitoring**:
   - Database dashboard shows document count, storage
   - Query performance metrics

3. **Logging**:
   - Code Engine logs available in IBM Log Analysis
   - Or use simple console.log for basic debugging

## Backup and Data Export

1. **Cloudant Replication**:
   - Built-in continuous replication
   - Can replicate to another Cloudant instance

2. **Manual Export**:
   - Admin dashboard export feature
   - Scheduled exports via cron job (optional)

3. **Data Retention**:
   - Keep data indefinitely (within storage limits)
   - Or implement automatic cleanup after event

## Future Enhancements (Optional)

1. **QR Code Generation**: Generate QR code linking to feedback form
2. **Multi-language Support**: Add i18n for international attendees
3. **Email Notifications**: Send summary email after event
4. **Analytics Dashboard**: More detailed charts and insights
5. **Multiple Sessions**: Support tracking feedback for multiple workshops
6. **Sentiment Analysis**: Use Watson NLU to analyze comments

## Conclusion

This architecture provides:
- ✅ **Quick deployment**: < 1 hour to production
- ✅ **Low cost**: Free tier sufficient for event
- ✅ **Scalable**: Auto-scales with demand
- ✅ **Reliable**: Managed services with built-in redundancy
- ✅ **Simple**: Minimal code, maximum IBM Cloud services
- ✅ **Real-time**: Live dashboard updates
- ✅ **Export ready**: CSV/JSON export built-in

**Recommended Next Steps**:
1. Review and approve this architecture
2. Create IBM Cloud account (if not already done)
3. Switch to Code mode to implement the solution
4. Deploy and test before the event