
# CivicFixAI – System Architecture

```mermaid
flowchart TD
    A[Citizen] --> F[React + Vite Frontend]
    B[Administrator] --> F
    C[Ward Engineer] --> F

    F -->|Axios + JWT| G[Express REST API]

    G --> H[Authentication & Authorization]
    G --> I[Issue Management]
    G --> J[Analytics Services]
    G --> K[AI Services]

    H --> L[(Prisma ORM + SQLite)]
    I --> L
    J --> L
    K --> L

    K --> M[NLP Classifier]
    K --> N[AI Chat Assistant]

    I --> O[Image Uploads]
    I --> P[Issue Status History]
```
