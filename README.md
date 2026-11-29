# 🏙️ CivicFix AI
### Smart City. Smarter Solutions.

<p align="center">
  <b>An AI-powered Smart City Civic Issue Reporting and Infrastructure Management Platform</b>
</p>

<p align="center">
  Connecting Citizens, Administrators and Field Engineers through Intelligent Technology.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Database-Neon%20PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/ORM-Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
</p>

<p align="center">
  <a href="ADD_LIVE_WEBSITE_URL">🌐 Live Website</a> •
  <a href="ADD_VIDEO_DEMO_URL">🎬 Watch Demo</a> •
  <a href="#-features">✨ Features</a> •
  <a href="#-installation">🚀 Installation</a>
</p>

---

# 🌆 About CivicFix AI

CivicFix AI is a modern smart city platform designed to improve the way citizens report civic problems and how city authorities manage and resolve them.

Traditional civic complaint systems can be slow, disconnected and difficult to track.

CivicFix AI brings citizens, administrators and engineers together through one centralized digital platform.

Citizens can report infrastructure problems, administrators can monitor and manage complaints, and engineers can handle assigned maintenance tasks.

**Our vision:** Make cities smarter, cleaner, safer and more responsive through technology.

---

# 🎬 Website Demo

Explore the CivicFix AI platform through our website walkthroughs.

### Video 1 – Platform Walkthrough

[▶ Watch CivicFix AI Video 1](frontend/public/video.mp4)

### Video 2 – Website Experience

[▶ Watch CivicFix AI Video 2](frontend/public/video1.mp4)

**Live Website:** [Open CivicFix AI](ADD_LIVE_WEBSITE_URL)

---

# 🖥️ Website Screenshots

### 01. Smart City Experience

<p align="center">
  <img src="frontend/screenshots/city.png" width="100%" alt="CivicFix Smart City Interface"/>
</p>

### 02. Admin Dashboard

<p align="center">
  <img src="frontend/screenshots/admin.png" width="100%" alt="CivicFix Admin Dashboard"/>
</p>

### 03. Home Page

<p align="center">
  <img src="frontend/screenshots/h.png" width="100%" alt="CivicFix Home Page"/>
</p>

### 04. Platform Preview

<p align="center">
  <img src="frontend/screenshots/image.png" width="100%" alt="CivicFix Website Preview"/>
</p>

---

# ✨ Features

## 👨‍👩‍👧 Citizen Portal

- User registration and authentication.
- Submit civic complaints.
- Upload issue images.
- Track reported issues.
- View complaint status.
- Access a modern responsive interface.

## 🛡️ Admin Dashboard

- Centralized complaint management.
- Monitor reported civic issues.
- Manage users and operational workflows.
- Track complaint progress.
- View city-level information.

## 👷 Engineer Dashboard

- View assigned civic tasks.
- Monitor assigned issues.
- Update task progress.
- Manage maintenance workflows.

## 🗺️ Smart City & Maps

- Visualize reported civic issues.
- Location-based issue management.
- Interactive map experience.
- Better understanding of city infrastructure problems.

## 🤖 AI Integration

- AI-assisted civic issue workflows.
- Intelligent assistance through integrated AI services.
- Potential for automated issue classification and prioritization.

## ☁️ Cloud & Media Management

- Cloud-based image management.
- Organized backend services.
- Database-backed application workflows.

---

# 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| API Framework | Express.js |
| Database | Neon PostgreSQL |
| ORM | Prisma |
| Image Management | Cloudinary |
| AI Services | Integrated AI service |
| Deployment | Vercel |
| Version Control | Git & GitHub |

---

# 🏗️ System Architecture

```text
                 CIVICFIX AI
                      |
          +-----------+-----------+
          |                       |
      CITIZENS                  ADMINS
          |                       |
          +-----------+-----------+
                      |
               REACT FRONTEND
                  + VITE
                      |
                 REST APIs
                      |
              NODE.JS + EXPRESS
                      |
              +-------+-------+
              |               |
          PRISMA ORM       AI SERVICES
              |
       NEON POSTGRESQL
              |
         CLOUDINARY
        IMAGE STORAGE
```

---

# 📂 Project Structure

```text
CivicFixAI/
│
├── api/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── scripts/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── services/
│
├── frontend/
│   ├── public/
│   │   ├── video.mp4
│   │   └── video1.mp4
│   │
│   ├── screenshots/
│   │   ├── admin.png
│   │   ├── city.png
│   │   ├── h.png
│   │   └── image.png
│   │
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── docs/
│   └── architecture.md
│
├── README.md
├── package.json
├── vercel.json
└── .gitignore
```

---

# 🚀 Installation & Setup

## Prerequisites

Install the following:

- Node.js and npm
- Git
- Neon PostgreSQL account
- Cloudinary account (if using cloud image uploads)
- Required AI API credentials (if enabled)

## 1. Clone Repository

```bash
git clone https://github.com/diplomain/CivicFixAI.git
```

```bash
cd CivicFixAI
```

## 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

## 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

## 4. Configure Environment Variables

Create environment files based on the provided examples:

```text
.env.example
backend/.env.example
frontend/.env.example
```

Add the required credentials and configuration values to the corresponding local environment files.

Configure your database URL, authentication secrets, Cloudinary credentials and AI service credentials where required.

**Never upload actual API keys, passwords or production secrets to GitHub.**

## 5. Generate Prisma Client

From the backend directory:

```bash
npx prisma generate
```

Apply the appropriate database migrations after configuring the Neon database:

```bash
npx prisma migrate deploy
```

## 6. Start Development Servers

Use the development scripts defined in the respective `package.json` files.

Frontend:

```bash
cd frontend
npm run dev
```

Backend:

```bash
cd backend
npm run dev
```

---

# 🌍 Deployment

CivicFix AI is structured for deployment using Vercel and Neon PostgreSQL.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend / API | Vercel |
| Database | Neon PostgreSQL |
| Image Storage | Cloudinary |
| Source Code | GitHub |

Deployment requires the appropriate environment variables, database configuration and production build settings.

---

# 🎯 Project Objectives

1. Simplify civic complaint registration.
2. Improve communication between citizens and authorities.
3. Provide centralized issue monitoring.
4. Support efficient engineer task management.
5. Use AI and modern web technologies to improve civic workflows.

---

# 🔮 Future Enhancements

- Advanced AI-powered complaint classification.
- Automated complaint prioritization.
- Real-time notifications.
- Advanced city analytics.
- Improved multilingual support.
- Mobile application integration.
- Predictive civic maintenance insights.

---

# 👨‍💻 Development

**Project Name:** CivicFix AI

**Domain:** Smart City / Artificial Intelligence / Full Stack Development

**Repository:** [CivicFixAI](https://github.com/diplomain/CivicFixAI)

**GitHub:** [diplomain](https://github.com/diplomain)

---

<p align="center">
  <h2 align="center">🌍 Building Smarter Cities, Together.</h2>
  <p align="center">
    <b>CivicFix AI — Technology for Better Communities.</b>
  </p>
</p>