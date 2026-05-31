<p align="center">
  <h1 align="center">🏥 CareSync API</h1>
  <p align="center">
    <strong>Healthcare Appointment & Patient Management REST API</strong>
  </p>
  <p align="center">
    A comprehensive, production-ready RESTful API for managing healthcare appointments, patient records, and doctor schedules. Built with Clean Architecture, SOLID Principles, and enterprise-grade security.
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest">
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger">
</p>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [API Endpoints](#-api-endpoints)
- [Environment Variables](#-environment-variables)
- [Testing](#-testing)
- [Docker](#-docker)
- [Project Structure](#-project-structure)
- [Design Patterns & SOLID](#-design-patterns--solid)
- [License](#-license)

---

## 🎯 Overview

**CareSync** solves a real-world problem — the difficulty of managing healthcare appointments and medical records. The API supports three user roles:

| Role | Capabilities |
|------|-------------|
| 🧑‍💼 **Patient** | Search doctors, book appointments, view medical records, submit reviews |
| 👨‍⚕️ **Doctor** | Manage availability, confirm/complete appointments, create medical records |
| 🛡️ **Admin** | User management, system statistics, content moderation |

---

## ✨ Features

### Authentication & Security
- ✅ JWT-based authentication with **access + refresh tokens**
- ✅ Password hashing with **BCrypt** (12 salt rounds)
- ✅ **Role-Based Access Control** (RBAC) — Patient, Doctor, Admin
- ✅ Password reset via email with secure token
- ✅ **Rate limiting** — different limits for auth vs general routes
- ✅ Input validation with **express-validator**
- ✅ Security headers with **Helmet**
- ✅ **CORS** configuration

### Appointment Management
- ✅ Smart appointment booking with **conflict detection**
- ✅ Doctor availability management with flexible time slots
- ✅ **5-step validation** on booking: future date, working hours, conflicts, duplicates, doctor availability
- ✅ Status transitions: `pending → confirmed → completed`
- ✅ Cancellation with reason tracking
- ✅ Upcoming appointments view

### Medical Records
- ✅ Complete patient medical records
- ✅ Prescriptions with medication, dosage, frequency
- ✅ Vital signs tracking (blood pressure, heart rate, temperature)
- ✅ File attachments for lab results
- ✅ Follow-up date management

### Doctor Search & Discovery
- ✅ Search by specialization, city, rating, fee
- ✅ Full-text search with MongoDB text indexes
- ✅ Sorting by rating, experience, consultation fee
- ✅ Pagination with metadata

### Reviews & Ratings
- ✅ Patient reviews after completed appointments
- ✅ **Automatic rating recalculation** using MongoDB aggregation
- ✅ Admin moderation (visibility toggle)
- ✅ One review per appointment enforcement

### Notifications
- ✅ In-app notification system
- ✅ Email notifications (Nodemailer) for appointments
- ✅ Beautiful HTML email templates
- ✅ Read/unread tracking

### Developer Experience
- ✅ **Swagger/OpenAPI** interactive documentation
- ✅ Comprehensive error handling with error codes
- ✅ **Winston** structured logging (file + console)
- ✅ Database seeding with realistic data
- ✅ Docker & Docker Compose support
- ✅ ESLint + Prettier code quality
- ✅ Beautiful landing page

---

## 🏗 Architecture

The project follows **Clean Architecture** with a modular, feature-based structure:

```
src/
├── config/           # App configuration (env, database, swagger)
├── modules/          # Feature modules (each self-contained)
│   ├── auth/         # Authentication & authorization
│   ├── user/         # User profile management
│   ├── doctor/       # Doctor profiles & availability
│   ├── appointment/  # Appointment booking & management
│   ├── medical-record/ # Patient medical records
│   ├── review/       # Reviews & ratings
│   └── notification/ # Notification system
├── shared/           # Shared infrastructure
│   ├── errors/       # Custom error classes & codes
│   ├── middleware/    # Auth, validation, rate limiting
│   ├── utils/        # Logger, pagination, email, JWT
│   └── types/        # TypeScript interfaces & enums
├── database/         # Seeds & migrations
├── app.ts            # Express app setup
└── server.ts         # Entry point
```

Each module follows the same structure:
```
module/
├── module.model.ts       # Mongoose schema
├── module.repository.ts  # Data access layer
├── module.service.ts     # Business logic
├── module.controller.ts  # HTTP request handling
├── module.validator.ts   # Input validation rules
└── module.routes.ts      # Route definitions
```

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **TypeScript** | Type safety & better developer experience |
| **Node.js** | JavaScript runtime |
| **Express.js** | Web framework |
| **MongoDB** | NoSQL database |
| **Mongoose** | ODM for MongoDB |
| **JWT** | Token-based authentication |
| **BCrypt** | Password hashing |
| **express-validator** | Request validation |
| **Swagger (swagger-jsdoc)** | API documentation |
| **Jest + Supertest** | Testing framework |
| **Winston** | Structured logging |
| **Nodemailer** | Email service |
| **Multer** | File uploads |
| **Docker** | Containerization |
| **Helmet + CORS** | Security |
| **ESLint + Prettier** | Code quality |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0.0
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/shroukshaker/caresync-api.git
cd caresync-api

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# 4. Create uploads directory
mkdir uploads

# 5. Seed the database (optional)
npm run seed

# 6. Start development server
npm run dev
```

The API will be available at:
- **API:** `http://localhost:5000/api/v1`
- **Swagger Docs:** `http://localhost:5000/api-docs`
- **Landing Page:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

### Test Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@caresync.com | Admin@123456 |
| Patient | patient@caresync.com | Patient@123456 |
| Doctor | ahmed.hassan@caresync.com | Doctor@123456 |

---

## 📚 API Endpoints

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login | ❌ |
| POST | `/refresh-token` | Refresh access token | ❌ |
| POST | `/forgot-password` | Request password reset | ❌ |
| POST | `/reset-password/:token` | Reset password | ❌ |
| POST | `/change-password` | Change password | ✅ |
| GET | `/me` | Get current user | ✅ |

### Users (`/api/v1/users`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/profile` | Get own profile | ✅ |
| PATCH | `/profile` | Update profile | ✅ |
| PATCH | `/avatar` | Upload avatar | ✅ |
| DELETE | `/account` | Deactivate account | ✅ |
| GET | `/` | List users | ✅ Admin |
| PATCH | `/:id/status` | Toggle user status | ✅ Admin |

### Doctors (`/api/v1/doctors`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Search doctors | ❌ |
| GET | `/specializations` | List specializations | ❌ |
| GET | `/:id` | Doctor details | ❌ |
| GET | `/:id/available-slots` | Available slots | ❌ |
| POST | `/profile` | Create profile | ✅ Doctor |
| PATCH | `/profile` | Update profile | ✅ Doctor |
| PUT | `/availability` | Set availability | ✅ Doctor |

### Appointments (`/api/v1/appointments`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Book appointment | ✅ Patient |
| GET | `/` | List appointments | ✅ |
| GET | `/upcoming` | Upcoming appointments | ✅ |
| GET | `/stats` | Statistics | ✅ Admin |
| GET | `/:id` | Appointment details | ✅ |
| PATCH | `/:id/confirm` | Confirm | ✅ Doctor |
| PATCH | `/:id/complete` | Complete | ✅ Doctor |
| PATCH | `/:id/cancel` | Cancel | ✅ |

### Medical Records (`/api/v1/medical-records`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Create record | ✅ Doctor |
| GET | `/` | List records | ✅ |
| GET | `/:id` | Record details | ✅ |
| PATCH | `/:id` | Update record | ✅ Doctor |

### Reviews (`/api/v1/reviews`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Submit review | ✅ Patient |
| GET | `/my-reviews` | My reviews | ✅ Patient |
| GET | `/doctor/:doctorId` | Doctor reviews | ❌ |
| PATCH | `/:id` | Update review | ✅ Patient |
| DELETE | `/:id` | Delete review | ✅ Patient |
| PATCH | `/:id/visibility` | Toggle visibility | ✅ Admin |

### Notifications (`/api/v1/notifications`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get notifications | ✅ |
| GET | `/unread-count` | Unread count | ✅ |
| PATCH | `/read-all` | Mark all read | ✅ |
| PATCH | `/:id/read` | Mark as read | ✅ |

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/caresync` |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Access token expiry | `1d` |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `BCRYPT_SALT_ROUNDS` | BCrypt rounds | `12` |
| `EMAIL_HOST` | SMTP host | `sandbox.smtp.mailtrap.io` |
| `EMAIL_PORT` | SMTP port | `2525` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Run in watch mode
npm run test:watch

# Type checking
npm run typecheck
```

Tests use **MongoDB Memory Server** for isolated, in-memory database testing.

---

## 🐳 Docker

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f api
```

The Docker setup includes:
- **Multi-stage build** for optimized image size
- **Non-root user** for security
- **Health checks** for both API and MongoDB
- **Persistent volumes** for data, uploads, and logs

---

## 🎨 Design Patterns & SOLID

| Pattern | Implementation |
|---------|---------------|
| **Repository** | Data access abstraction (`*.repository.ts`) |
| **DTO** | Separate types for input/output |
| **Factory** | `AppError.notFound()`, `AppError.unauthorized()` |
| **Strategy** | Extensible notification channels |
| **Middleware** | Express middleware chain |
| **Module** | Feature-based code organization |
| **Singleton** | Database connection, Logger |

| SOLID Principle | Implementation |
|----------------|---------------|
| **Single Responsibility** | Controller → HTTP, Service → Logic, Repository → Data |
| **Open/Closed** | Notification system extensible without modification |
| **Liskov Substitution** | Repository can be swapped |
| **Interface Segregation** | Specific DTOs per operation |
| **Dependency Inversion** | Services → Repository abstractions |

---

## 👩‍💻 Author

**Shrouk Shaker**

- GitHub: [@shroukshaker](https://github.com/shroukshaker)
- LinkedIn: [/in/shroukshaker](https://linkedin.com/in/shroukshaker)
- Email: shroukshaker98@gmail.com

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ and ☕ by <strong>Shrouk Shaker</strong>
</p>
