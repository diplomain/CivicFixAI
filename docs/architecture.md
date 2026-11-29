# CivicFix AI – System Architecture

```mermaid
flowchart TD
    A[Citizen] --> F[React 18 + Vite + 3D R3F + MapLibre + GSAP]
    B[Administrator] --> F
    C[Ward Engineer] --> F

    F -->|Axios + JWT| G[Express REST API / Vercel Serverless]

    G --> H[JWT Auth & Role Guards]
    G --> I[Issue & Ad Management]
    G --> J[Analytics & Audit Logs]
    G --> K[Multilingual NLP Triage]

    H --> L[(Prisma 6 + Neon PostgreSQL)]
    I --> L
    J --> L
    K --> L

    I --> O[Cloudinary Persistent Image Storage]
    I --> P[Issue Status History]
```
