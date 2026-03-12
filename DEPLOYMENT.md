# ZenBar - Deployment Guide

## Local Development
```bash
npm install
npm run dev
# → http://localhost:5173
```

## Production Build
```bash
npm run build
npm run preview  # → http://localhost:4173
```

## Cloud Run Deployment

### Prerequisites
- Docker Desktop installed
- Google Cloud CLI installed & authenticated
- GCP Project: `gen-lang-client-0489383571`

### Deploy
```bash
PROJECT_ID=gen-lang-client-0489383571
APP_NAME=zenbar
REGION=asia-northeast1

gcloud builds submit --tag gcr.io/$PROJECT_ID/$APP_NAME

gcloud run deploy $APP_NAME \
  --image gcr.io/$PROJECT_ID/$APP_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --port 8080

gcloud run services describe $APP_NAME --region $REGION --format "value(status.url)"
```
