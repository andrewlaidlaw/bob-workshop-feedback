# Cloudant Database Setup Guide

## Issue: Missing legacyCredentials Parameter

When creating a Cloudant instance, you need to specify the `legacyCredentials` parameter.

## Quick Fix - Create Cloudant Instance

### Option 1: Using IBM Cloud CLI (Recommended)

```bash
# Create Cloudant instance with required parameters
ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south \
  -p '{"legacyCredentials": false}'
```

**Note:** Setting `legacyCredentials` to `false` uses IAM authentication (recommended for security).

### Option 2: Using IBM Cloud Console (Easier)

1. **Go to IBM Cloud Catalog:**
   - Visit: https://cloud.ibm.com/catalog/services/cloudant
   - Or search for "Cloudant" in the IBM Cloud console

2. **Configure the Service:**
   - **Service name:** `feedback-db`
   - **Region:** Choose your preferred region (e.g., `us-south`, `eu-gb`)
   - **Pricing plan:** Select **Lite** (free tier)
   - **Authentication method:** Select **IAM and legacy credentials** or **IAM only**

3. **Click "Create"**

4. **Wait for provisioning** (usually takes 1-2 minutes)

## Get Service Credentials

### Using IBM Cloud CLI

```bash
# Create service credentials
ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db

# View credentials
ibmcloud resource service-key feedback-db-key
```

### Using IBM Cloud Console

1. Go to: https://cloud.ibm.com/resources
2. Find and click on `feedback-db`
3. Click **Service credentials** in the left menu
4. Click **New credential**
5. Name: `feedback-db-key`
6. Role: `Manager`
7. Click **Add**
8. Click **View credentials** to see the details

## Save These Values

From the credentials output, save:

```json
{
  "apikey": "YOUR_API_KEY_HERE",
  "host": "YOUR_HOST.cloudantnosqldb.appdomain.cloud",
  "url": "https://YOUR_HOST.cloudantnosqldb.appdomain.cloud"
}
```

You'll need:
- **CLOUDANT_URL**: The `url` value
- **CLOUDANT_APIKEY**: The `apikey` value

## Complete Setup Commands

Here's the complete sequence with the fix:

```bash
# 1. Login to IBM Cloud
ibmcloud login

# 2. Target your resource group (if needed)
ibmcloud target -g CloudTeam

# 3. Create Cloudant instance with legacyCredentials parameter
ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south \
  -p '{"legacyCredentials": false}'

# 4. Wait a moment for provisioning, then create credentials
ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db

# 5. View your credentials
ibmcloud resource service-key feedback-db-key
```

## Verify Setup

```bash
# Check if instance exists
ibmcloud resource service-instance feedback-db

# List all Cloudant instances
ibmcloud resource service-instances --service-name cloudantnosqldb
```

## Test Connection

Once you have your credentials, test the connection:

```bash
# Replace with your actual values
export CLOUDANT_URL="https://your-host.cloudantnosqldb.appdomain.cloud"
export CLOUDANT_APIKEY="your-api-key"

# Test connection (list databases)
curl -X GET "$CLOUDANT_URL/_all_dbs" \
  -H "Authorization: Bearer $CLOUDANT_APIKEY"
```

Expected response: `[]` (empty array, since no databases exist yet)

## Alternative: Use Existing Cloudant Instance

If you already have a Cloudant instance:

```bash
# List existing instances
ibmcloud resource service-instances --service-name cloudantnosqldb

# Create credentials for existing instance
ibmcloud resource service-key-create feedback-db-key Manager \
  --instance-name YOUR_EXISTING_INSTANCE_NAME
```

## Troubleshooting

### Error: "Missing parameters legacyCredentials"

**Solution:** Add the `-p '{"legacyCredentials": false}'` parameter to the create command.

### Error: "Service instance already exists"

**Solution:** Either use the existing instance or delete it first:
```bash
ibmcloud resource service-instance-delete feedback-db
```

### Error: "Insufficient permissions"

**Solution:** Ensure you have the correct permissions in your IBM Cloud account:
- Resource group access
- Service creation permissions

Contact your IBM Cloud administrator if needed.

### Can't Find Resource Group

**Solution:** List available resource groups:
```bash
ibmcloud resource groups
```

Then target the correct one:
```bash
ibmcloud target -g YOUR_RESOURCE_GROUP_NAME
```

## Next Steps

Once you have your Cloudant credentials:

1. **Update your `.env` file:**
   ```env
   CLOUDANT_URL=https://your-host.cloudantnosqldb.appdomain.cloud
   CLOUDANT_APIKEY=your-api-key-here
   DB_NAME=feedback
   ADMIN_PASSWORD=your-secure-password
   SESSION_ID=bob-workshop-ipower-2026
   ```

2. **Test locally:**
   ```bash
   npm install
   npm start
   ```

3. **Deploy to IBM Cloud:**
   ```bash
   ./deploy.sh
   ```

## Quick Reference

### Create Cloudant (with fix)
```bash
ibmcloud resource service-instance-create feedback-db cloudantnosqldb lite us-south -p '{"legacyCredentials": false}'
```

### Create Credentials
```bash
ibmcloud resource service-key-create feedback-db-key Manager --instance-name feedback-db
```

### View Credentials
```bash
ibmcloud resource service-key feedback-db-key
```

### Delete Instance (if needed)
```bash
ibmcloud resource service-instance-delete feedback-db -f
```

---

**Need more help?** Check the [IBM Cloudant documentation](https://cloud.ibm.com/docs/Cloudant)