# 🤖 AutoHire AI - Intelligent Recruitment Assistant

An AI-powered recruitment SaaS platform that automates candidate screening, AI-based interviews, evaluation, and scheduling using a microservices architecture.

![AutoHire AI](https://img.shields.io/badge/AutoHire_AI-v1.0-818cf8?style=for-the-badge) ![Node.js](https://img.shields.io/badge/Node.js-v18-339933?style=for-the-badge) ![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge)

## 🏗 Architecture

```
┌──────────────┐     ┌───────────────────────────────────────┐
│   Frontend   │────▶│           API Gateway (:3000)          │
│  Next.js     │     │  Rate Limiting · CORS · Proxy Routing  │
│  (:3010)     │     └────────────────┬──────────────────────┘
└──────────────┘                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                  ▼
              ┌──────────┐    ┌──────────────┐   ┌──────────────┐
              │   Auth   │    │    Resume     │   │  Interview   │
              │  Service │    │   Service     │   │   Service    │
              │  (:3001) │    │   (:3002)     │   │   (:3003)    │
              └──────────┘    └──────────────┘   └──────────────┘
                    ▼                 ▼                  ▼
              ┌──────────┐    ┌──────────────┐   ┌──────────────┐
              │Evaluation│    │  Scheduling  │   │ Notification │
              │  Service │    │   Service    │   │   Service    │
              │  (:3004) │    │   (:3005)    │   │   (:3006)    │
              └──────────┘    └──────────────┘   └──────────────┘
                              ┌──────────────┐
                              │  PostgreSQL  │
                              │   (:5432)    │
                              └──────────────┘
```

## ✨ Features

- **Resume Processing** – Upload PDF/DOCX resumes, AI-powered skill extraction
- **AI Interviews** – Dynamic question generation based on job requirements and candidate profile
- **Smart Evaluation** – AI-powered scoring, ranking, and recommendations
- **Recruiter Dashboard** – Pipeline overview, analytics, candidate management
- **Admin Panel** – User management, system health monitoring
- **Interview Scheduling** – Schedule management with timeline view
- **Email Notifications** – Styled HTML email templates (with console fallback)
- **JWT Authentication** – Role-based access control (Admin / Recruiter)

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** and **npm**
- **PostgreSQL 15+** (or use Docker)
- **Docker & Docker Compose** (optional, for containerized deployment)

### Option 1: Run with Docker (Recommended)

```bash
# Clone and navigate
cd autohire-ai

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up --build
```

### Option 2: Run Locally (Development)

#### 1. Start PostgreSQL
Ensure PostgreSQL is running on `localhost:5432` with database `autohire_db`.

#### 2. Install Dependencies
```bash
# Shared module
cd shared && npm install && cd ..

# Install dependencies for each service
cd services/api-gateway && npm install && cd ../..
cd services/auth-service && npm install && cd ../..
cd services/resume-service && npm install && cd ../..
cd services/interview-service && npm install && cd ../..
cd services/evaluation-service && npm install && cd ../..
cd services/scheduling-service && npm install && cd ../..
cd services/notification-service && npm install && cd ../..

# Frontend
cd frontend && npm install && cd ..
```

#### 3. Setup Database & Seed Data
```bash
cd shared && node database/seed.js && cd ..
```

#### 4. Start All Services
Start each service in a separate terminal:
```bash
# Terminal 1 - API Gateway
cd services/api-gateway && npm start

# Terminal 2 - Auth Service
cd services/auth-service && npm start

# Terminal 3 - Resume Service
cd services/resume-service && npm start

# Terminal 4 - Interview Service
cd services/interview-service && npm start

# Terminal 5 - Evaluation Service
cd services/evaluation-service && npm start

# Terminal 6 - Scheduling Service
cd services/scheduling-service && npm start

# Terminal 7 - Notification Service
cd services/notification-service && npm start

# Terminal 8 - Frontend
cd frontend && npm run dev
```

#### 5. Open the App
- **Frontend**: http://localhost:3000 (Next.js dev server)
- **API Gateway**: http://localhost:3000 (when running services directly)

## 🔐 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@autohire.ai | admin123 |
| Recruiter | recruiter@autohire.ai | recruiter123 |
| Recruiter | mike@autohire.ai | recruiter123 |

## 📡 API Endpoints

### Auth Service (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login and get JWT token |
| GET | `/me` | Get current user profile |
| GET | `/users` | List all users (admin) |
| PUT | `/users/:id/role` | Update user role (admin) |

### Resume Service (`/api/resumes`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload and parse resume |
| GET | `/candidates` | List candidates |
| GET | `/candidates/:id` | Get candidate details |
| PUT | `/candidates/:id/status` | Update candidate status |

### Interview Service (`/api/interviews`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/start` | Start new AI interview |
| POST | `/:id/respond` | Submit response |
| GET | `/:id` | Get interview details |
| GET | `/` | List all interviews |

### Evaluation Service (`/api/evaluations`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/evaluate/:interviewId` | Evaluate interview |
| GET | `/rankings/:jobId` | Get ranked candidates |
| GET | `/:id` | Get evaluation details |

### Scheduling Service (`/api/scheduling`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/schedule` | Schedule interview |
| GET | `/` | List schedules |
| PUT | `/:id` | Update schedule |
| DELETE | `/:id` | Cancel schedule |

### Notification Service (`/api/notifications`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/send` | Send notification |
| GET | `/` | List notifications |

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 15, Sequelize ORM |
| AI | OpenAI API (with mock fallback) |
| Auth | JWT, bcrypt |
| File Processing | multer, pdf-parse, mammoth |
| Email | Nodemailer |
| Containerization | Docker, Docker Compose |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Winston |
| Validation | Joi |

## 📁 Project Structure

```
autohire-ai/
├── docker-compose.yml       # Container orchestration
├── .env                     # Environment variables
├── README.md
├── shared/                  # Shared code across services
│   ├── database/
│   │   ├── config.js        # Sequelize config
│   │   ├── index.js         # DB initialization & models
│   │   ├── seed.js          # Seed data script
│   │   └── models/          # Sequelize models
│   ├── middleware/           # Auth, error handling
│   └── utils/               # Logger, validators
├── services/
│   ├── api-gateway/         # Central routing & security
│   ├── auth-service/        # JWT authentication
│   ├── resume-service/      # Resume upload & parsing
│   ├── interview-service/   # AI interview engine
│   ├── evaluation-service/  # Candidate scoring
│   ├── scheduling-service/  # Interview scheduling
│   └── notification-service/# Email notifications
└── frontend/                # Next.js application
    └── src/
        ├── app/             # Pages (App Router)
        ├── components/      # Reusable components
        └── lib/             # API client, auth context
```

## ⚙️ Configuration

Copy `.env.example` to `.env` and configure:

- **Database**: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- **JWT**: `JWT_SECRET` (change in production!)
- **OpenAI**: `OPENAI_API_KEY` (optional, mock fallback available)
- **Email**: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (optional, console fallback)

## 📝 License

MIT
