# Lost and Found Java Application

A full-stack campus **Lost & Found Portal** for **Malnad College of Engineering, Hassan**, rebuilt from scratch using **Java 21 + Spring Boot 3.4** on the backend and **React 19 + Vite** on the frontend.

> This repository is a clean Java + React conversion of [`lost-and-found-app`](https://github.com/AbdulRiyan7892/lost-and-found-app) (the original Node.js/Express + MongoDB app remains untouched).

## Tech Stack

- **Backend (`backend/`)**
  - Java 21, Spring Boot 3.4.5
  - Spring Web, Spring Data JPA, Spring Security, Jakarta Validation
  - Stateless JWT authentication (JJWT 0.12.6) + BCrypt password hashing
  - File-backed H2 database for zero-config local persistence (PostgreSQL profile included via `--spring.profiles.active=postgres`)
  - Local multipart image upload & static serving (`/uploads/**`) with format and size validation
  - Automatic campus demo data seeding on first startup
- **Frontend (`frontend/`)**
  - React 19, Vite 6, React Router 7
  - Vanilla CSS design system inspired by the MCE Hassan campus palette (Deep Teal, Terracotta Ochre, Warm Stone)
  - Responsive layout, Fraunces + Plus Jakarta Sans typography, Lucide icons
  - Split-screen login/register, searchable Lost & Found boards, category/status filters, detail modal, drag-and-drop photo upload, toast notifications, and custom confirmation dialogs

## Demo Account

When the app boots with an empty database, sample campus items and users are automatically seeded:

- **Username:** `demo`
- **Password:** `demo123`

## Quick Start

### Prerequisites
- Java 21+
- Maven 3.9+
- Node.js 20+ and npm

### Run Both Services
```bash
chmod +x start.sh
./start.sh
```

Or run them separately:

**Backend (port 8080):**
```bash
cd backend
mvn spring-boot:run
```

**Frontend (port 5173):**
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:8080`.

## Running Tests

```bash
cd backend
mvn test
```

## REST API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Backend health check |
| `POST` | `/api/register` | Public | Register a new account (returns JWT + user) |
| `POST` | `/api/login` | Public | Authenticate user (returns JWT + user) |
| `GET` | `/api/profile` | Bearer JWT | Get current user profile |
| `PUT` | `/api/profile` | Bearer JWT | Update display name and contact number |
| `GET` | `/api/stats` | Public | Portal summary counts (lost, found, returned) |
| `GET` | `/api/items` | Public | List items (filters: `type`, `category`, `status`, `q`) |
| `GET` | `/api/items/{id}` | Public | Get single item details |
| `GET` | `/api/items/mine` | Bearer JWT | List items reported by the signed-in user |
| `POST` | `/api/items` | Bearer JWT | Create item (`multipart/form-data`, optional `image`) |
| `PATCH` | `/api/items/{id}/status` | Owner JWT | Toggle item status (`open` / `resolved`) |
| `DELETE` | `/api/items/{id}` | Owner JWT | Delete an item report |

## PostgreSQL Configuration (Optional)

Run with the `postgres` profile and supply environment variables:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/lostfound
export DB_USERNAME=postgres
export DB_PASSWORD=your_password
export JWT_SECRET=your_strong_base64_secret
cd backend && mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

## Deploy on Render (Backend) & Vercel (Frontend)

This repository includes ready-to-use deployment configs:
- **Render:** [`render.yaml`](render.yaml) + [`backend/Dockerfile`](backend/Dockerfile)
- **Vercel:** [`frontend/vercel.json`](frontend/vercel.json) + [`frontend/.env.example`](frontend/.env.example)

### 1. Deploy Backend on Render
1. Open [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint** (or **Web Service**).
2. Connect `AbdulRiyan7892/lost-and-found-java-application`.
3. Render automatically reads `render.yaml` and builds `backend/Dockerfile` (`lost-and-found-java-backend`, free plan, health check `/api/health`).
4. Copy the live backend URL (e.g. `https://lost-and-found-java-backend.onrender.com`).

> **Note:** On Render's free tier, local disk storage (H2 database + new user-uploaded photos) resets on redeploy/restart; seeded campus items and sample photos are automatically restored on boot. For permanent data persistence, add a Render PostgreSQL database and set `SPRING_PROFILES_ACTIVE=postgres`, `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

### 2. Deploy Frontend on Vercel
1. Open [Vercel](https://vercel.com/new) and import `AbdulRiyan7892/lost-and-found-java-application`.
2. Set **Root Directory** to `frontend`.
3. Framework preset is automatically detected as **Vite** (`npm run build`, output `dist`).
4. Add environment variable:
   - `VITE_API_URL` = your Render backend URL (no trailing slash, e.g. `https://lost-and-found-java-backend.onrender.com`)
5. Click **Deploy**. CORS is already configured via `https://*.vercel.app` patterns in `render.yaml`, and `frontend/vercel.json` handles React Router SPA refreshes.

## Project Structure

```text
lost-and-found-java-application/
├── backend/
│   ├── pom.xml
│   ├── uploads/                  # Seeded & uploaded item photos
│   └── src/
│       ├── main/java/com/mce/lostfound/
│       │   ├── config/           # SecurityConfig, WebConfig, DataSeeder
│       │   ├── controller/       # AuthController, ItemController
│       │   ├── dto/              # Request/Response Java records
│       │   ├── entity/           # User, Item, ItemType, ItemCategory, ItemStatus
│       │   ├── exception/        # ApiException, GlobalExceptionHandler
│       │   ├── repository/       # Spring Data JPA repositories
│       │   ├── security/         # JwtService, JwtAuthenticationFilter
│       │   └── service/          # AuthService, ItemService, FileStorageService
│       ├── main/resources/       # application.properties (+ postgres profile)
│       └── test/java/            # Integration tests (LostFoundApiTests)
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── public/                   # Campus imagery & favicon
│   └── src/
│       ├── api/                  # Fetch client with JWT handling
│       ├── components/           # Navbar, ItemCard, ItemModal, ConfirmDialog, Footer
│       ├── context/              # AuthContext, ToastContext
│       ├── pages/                # HomePage, ItemsPage, ReportItemPage, MyReportsPage, AuthPage
│       └── utils/                # Formatting & WhatsApp helpers
└── start.sh
```
