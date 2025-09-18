# Chatbot Platform (NestJS + React Widget)

## Overview

This project includes:

- **Backend**: Chatbot API built with [NestJS](https://nestjs.com/).
- **Frontend Widget**: React-based chat widget for embedding into websites.
- **Database**: PostgreSQL (with optional pgvector support).
- **Cache & Queue**: Redis for session management and queue handling.

The entire stack is containerized and orchestrated using **Docker Compose**.

---

## Requirements

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/)
- A `.env` file for environment variables.

---

## Project Structure

```
.
├── final-project-chatbot-api/          # NestJS API
│   ├── Dockerfile
│   ├── src/
│   └── ...
├── docker-compose.yml
└── .env
```

---

## Environment Configuration

Create a **`.env`** file in the project root:

```env
# final-project-chatbot-api
PORT=3001

# Database
DB_TYPE=xxx
DB_HOST=xxx
DB_PORT=xxx
DB_USERNAME=xxx
DB_PASSWORD=xxx
DB_NAME=xxx

# Redis
REDIS_HOST=xxx
REDIS_PORT=xxx
REDIS_PASSWORD=xxx

# Authentication & Security
JWT_SECRET=xxx
JWT_EXPIRES_IN=xxx
RECAPTCHA_SECRET_KEY=xxx
RECAPTCHA_SITE_KEY=xxx
OTP_SECRET_KEY=xxx

# AI Integration
OPENAI_API_KEY=xxx

# Conversation Settings
CONVERSATION_ENCRYPTION_KEY=xxx
CONVERSATION_ARCHIVE_AFTER_DAYS=xxx
```

---

## Run with Docker Compose

### **1. Build and start containers**

```bash
docker-compose --env-file .env up -d --build
```

- `--env-file .env`: Load environment variables from `.env`.
- `-d`: Run containers in detached mode.
- `--build`: Force rebuild of images.

---

### **2. Check running containers**

```bash
docker ps
```

Services:

- **Backend API** → [http://localhost:3001](http://localhost:3001)
- **Frontend Widget (Demo)** → [http://localhost:3000](http://localhost:3000)

---

### **3. View logs**

```bash
docker-compose logs -f final-project-chatbot-api
```

---

## Health Check

The final-project-chatbot-api includes a Docker **healthcheck** to verify:

- PostgreSQL connectivity.
- Redis availability.

---

## Useful Commands

Stop all containers:

```bash
docker-compose down
```

Rebuild everything:

```bash
docker-compose down --rmi all
docker-compose --env-file .env up -d --build
```

Access backend container shell:

```bash
docker exec -it nestjs-backend sh
```

---

### References

- [NestJS Documentation](https://nestjs.com/)
- [React Documentation](https://react.dev/)
- [Docker Compose](https://docs.docker.com/compose/)
