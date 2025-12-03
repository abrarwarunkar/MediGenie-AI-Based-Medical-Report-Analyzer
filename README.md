# MediGenie – AI-Based Medical Report Analyzer

MediGenie is a secure web platform where users can upload medical reports (PDF/Images), extract text using OCR, and receive AI-generated summaries and anomaly detection.

## Tech Stack

- **Frontend**: Next.js (App Router), Tailwind CSS
- **Backend**: Node.js, Express, Prisma
- **Database**: PostgreSQL
- **AI Services**: Python (FastAPI), GCP Vision API, GCP Cloud Storage
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Node.js (v18+)
- Python (v3.9+)
- Docker & Docker Compose
- Google Cloud Platform Account (for Vision API & Storage)

## Getting Started

### 1. Clone and Setup

```bash
cd MediGenie
```

### 2. Start Infrastructure (PostgreSQL + Python Services)

```bash
docker-compose up -d --build
```

This starts:
- PostgreSQL database on port 5432
- Summarization Service on port 8000
- Anomaly Detection Service on port 8001

### 3. Setup Backend

```bash
cd server
npm install --ignore-scripts
npx prisma generate
npx prisma db push  # or: npx prisma migrate dev --name init
npm run dev
```

The server will run on `http://localhost:5000`

### 4. Setup Frontend

```bash
cd client
npm install
npm run dev
```

The frontend will run on `http://localhost:3000`

### 5. Configure GCP (Optional for full functionality)

1. Create a GCP project
2. Enable Cloud Vision API and Cloud Storage
3. Create a service account and download credentials JSON
4. Update `server/.env` with the path to your credentials:
   ```
   GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/credentials.json"
   GCS_BUCKET_NAME="your-bucket-name"
   ```

## Environment Variables

See `server/.env.example` for required environment variables.

## Features

- ✅ User Authentication (JWT-based)
- ✅ Medical Report Upload
- ✅ OCR Text Extraction (GCP Vision API)
- ✅ AI Summarization
- ✅ Anomaly Detection
- ✅ Dashboard with Report History
- ✅ Detailed Report View

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Reports
- `POST /api/reports/upload` - Upload and process report (protected)
- `GET /api/reports` - Get all user reports (protected)
- `GET /api/reports/:id` - Get specific report details (protected)

## Troubleshooting

### npm install fails
Use `npm install --ignore-scripts` to bypass postinstall hooks.

### Prisma connection issues
Ensure PostgreSQL container is running: `docker ps`
Check connection string in `.env`

### Python services not responding
Check if containers are running: `docker-compose ps`
View logs: `docker-compose logs summarization-service`

## Project Structure

```
medigenie/
├── client/                 # Next.js frontend
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── config/
│   └── prisma/            # Database schema
├── python-services/
│   ├── summarization_service/
│   └── anomaly_detection_service/
└── docker-compose.yml
```

## License

MIT

