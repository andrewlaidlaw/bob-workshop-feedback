#!/bin/bash

# Bob Workshop Feedback App - IBM Cloud Deployment Script
# This script automates the deployment to IBM Cloud Code Engine

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   Bob Workshop Feedback App - IBM Cloud Deployment        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if IBM Cloud CLI is installed
if ! command -v ibmcloud &> /dev/null; then
    echo "❌ IBM Cloud CLI is not installed."
    echo "Please install it from: https://cloud.ibm.com/docs/cli"
    exit 1
fi

echo "✅ IBM Cloud CLI found"

# Check if logged in
if ! ibmcloud target &> /dev/null; then
    echo "❌ Not logged in to IBM Cloud"
    echo "Please run: ibmcloud login"
    exit 1
fi

echo "✅ Logged in to IBM Cloud"
echo ""

# Prompt for configuration
read -p "Enter Cloudant URL: " CLOUDANT_URL
read -p "Enter Cloudant API Key: " CLOUDANT_APIKEY
read -sp "Enter Admin Password: " ADMIN_PASSWORD
echo ""
read -p "Enter Session ID [bob-workshop-ipower-2026]: " SESSION_ID
SESSION_ID=${SESSION_ID:-bob-workshop-ipower-2026}

echo ""
echo "Configuration:"
echo "  Cloudant URL: ${CLOUDANT_URL:0:30}..."
echo "  Session ID: $SESSION_ID"
echo ""

read -p "Proceed with deployment? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 0
fi

echo ""
echo "🚀 Starting deployment..."
echo ""

# Create or select Code Engine project
PROJECT_NAME="feedback-app"
echo "📦 Setting up Code Engine project: $PROJECT_NAME"

if ibmcloud ce project get --name $PROJECT_NAME &> /dev/null; then
    echo "  Project exists, selecting..."
    ibmcloud ce project select --name $PROJECT_NAME
else
    echo "  Creating new project..."
    ibmcloud ce project create --name $PROJECT_NAME --select
fi

echo "✅ Project ready"
echo ""

# Deploy application
APP_NAME="feedback-api"
echo "🚀 Deploying application: $APP_NAME"

ibmcloud ce application create --name $APP_NAME \
  --build-source . \
  --strategy buildpacks \
  --port 3000 \
  --min-scale 0 \
  --max-scale 2 \
  --cpu 0.25 \
  --memory 0.5G \
  --env CLOUDANT_URL="$CLOUDANT_URL" \
  --env CLOUDANT_APIKEY="$CLOUDANT_APIKEY" \
  --env DB_NAME=feedback \
  --env ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  --env SESSION_ID="$SESSION_ID" \
  --env NODE_ENV=production \
  --env RATE_LIMIT_WINDOW_MS=3600000 \
  --env RATE_LIMIT_MAX_REQUESTS=5 \
  --wait

echo ""
echo "✅ Application deployed successfully!"
echo ""

# Get application URL
APP_URL=$(ibmcloud ce application get --name $APP_NAME --output json | grep -o '"url":"[^"]*' | cut -d'"' -f4)

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   Deployment Complete!                                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📝 Public Feedback Form:"
echo "   $APP_URL"
echo ""
echo "🔐 Admin Dashboard:"
echo "   $APP_URL/admin"
echo ""
echo "🏥 Health Check:"
echo "   $APP_URL/api/health"
echo ""
echo "📊 View application details:"
echo "   ibmcloud ce application get --name $APP_NAME"
echo ""
echo "📋 View logs:"
echo "   ibmcloud ce application logs --name $APP_NAME"
echo ""
echo "🔄 Update application:"
echo "   ibmcloud ce application update --name $APP_NAME --env KEY=VALUE"
echo ""
echo "🗑️  Delete application:"
echo "   ibmcloud ce application delete --name $APP_NAME"
echo ""

# Made with Bob
