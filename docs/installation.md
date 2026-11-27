# CivicFixAI – Installation & Setup Guide

## 1. Prerequisites

Install the following:

- Node.js 18 or above
- npm
- Git
- Visual Studio Code (recommended)

Verify installation:

```powershell
node --version
npm --version
git --version
```

## 2. Clone the Repository

```powershell
git clone https://github.com/diplomain/CivicFixAI.git
cd CivicFixAI
```

## 3. Backend Configuration

```powershell
cd backend
npm install
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables in `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=5000
```

Do not commit `.env` or share production secrets.

## 4. Database Setup

```powershell
npx prisma db push
node seed.js
```

The seed script populates the development database with sample data.

## 5. Start Backend

```powershell
npm start
```

Backend API:

`http://localhost:5000`

## 6. Frontend Configuration

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

## 7. Running Tests

In the backend terminal:

```powershell
cd backend
npm test
```

## 8. Troubleshooting

### Port already in use
Stop the process using the required port or configure another available port.

### Database errors
Check the DATABASE_URL value and run:

```powershell
npx prisma db push
```

### Dependency errors
Try:

```powershell
npm install
```

### Environment errors
Verify that the backend `.env` file exists and contains the required variables.

---

**Note:** This guide describes local development setup. Production deployment requires separate environment configuration and hosting services.