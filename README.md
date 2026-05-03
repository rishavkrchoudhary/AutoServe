# 🚗 AutoServe — Vehicle Service Management Platform

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring%20Boot-3.2.3-brightgreen?style=for-the-badge&logo=springboot" />
  <img src="https://img.shields.io/badge/Spring%20Cloud-2023.0.0-6db33f?style=for-the-badge&logo=spring" />
  <img src="https://img.shields.io/badge/AngularJS-1.x-red?style=for-the-badge&logo=angularjs" />
  <img src="https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker" />
  <img src="https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?style=for-the-badge&logo=jenkins" />
</p>

> **AutoServe** project is a full-stack web application designed to streamline vehicle service management by connecting customers, mechanics, and administrators on a single platform. The frontend is built using AngularJS, providing a simple and role-based user interface where customers can browse garages, book services, and make payments, while mechanics can manage their garage details, services, and bookings. Administrators have control over user verification and system monitoring. Initially, the system operates using mock data to simulate real interactions, allowing easy testing of features like login, registration, and booking flows without requiring a backend connection.

>The backend integration is designed using a microservices architecture built with Java Spring Boot, connected through an API Gateway. Once integrated, all frontend operations—such as authentication, garage listing, booking management, and payments—are handled via REST APIs, ensuring scalability and modularity. The project demonstrates real-world concepts like role-based access, API communication, and service-oriented architecture, making it highly relevant for modern web development and enterprise-level applications.

---

## 👥 Team

| Developer | Role |
|---|---|
| **Vishal Kesalapure** | Backend Microservices & API Design |
| **Rishav Choudhary** |Backend Microservices, DevOps, Docker |
| **Sandhya Yankikar** |Backend Microservices, Frontend (AngularJS) & Integration |

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Microservices](#-microservices)
- [Technology Stack](#-technology-stack)
- [Features by Role](#-features-by-role)
- [API Reference](#-api-reference)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Postman Collection](#-postman-collection)

---

## 🔍 Overview

AutoServe is designed around three user roles, each with a dedicated, access-controlled experience:

| Role | Description |
|---|---|
| **CUSTOMER** | Vehicle owners who browse garages, book services, track bookings, and pay bills |
| **SUPPLIER** | Garage owners / mechanics who manage their profile, accept/manage bookings, and add parts |
| **ADMIN** | Platform administrators who approve garages, manage users, and oversee the entire system |

---

## 🏗 Architecture

AutoServe follows a **microservices architecture** with a centralized API Gateway, service discovery via Eureka, and a shared Config Server for externalized configuration.

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (AngularJS)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │  HTTP / REST
                             ▼
┌───────────────────────────────────────────────────────────────── ┐
│              API GATEWAY  (Port 8080)                            │
│   • JWT Validation & Propagation (X-User-Id, X-User-Role)        │
│   • Route Forwarding to downstream services                      │
│   • CORS Configuration                                           │
└──┬────────────┬───────────┬───────────┬──────────────────────────┘
   │            │           │           │
   ▼            ▼           ▼           ▼
┌──────┐  ┌──────────┐ ┌────────┐ ┌─────────┐
│ User │  │  Garage  │ │Booking │ │Payment  │   
│:8081 │  │  :8082   │ │ :8083  │ │ :8085   │
└──┬───┘  └────┬─────┘ └───┬────┘ └────┬────┘
   │           │           │           │
   └───────────┴─────┬─────┴───────────┘
                     │
         ┌───────────▼──────────── ┐
         │      MySQL 8.0          │
         │  user_db / garage_db /  │
         │  booking_db / payment_db│
         └─────────────────────────┘

         ┌──────────────────┐   ┌──────────────────┐
         │  Eureka Server   │   │  Config Server   │
         │    (Port 8761)   │   │   (Port 8888)    │
         └──────────────────┘   └──────────────────┘
```

### Key Architectural Patterns

- **API Gateway Pattern** — Single entry point with JWT validation; forwards user identity via custom headers (`X-User-Id`, `X-User-Role`, `X-Username`)
- **Service Registry (Eureka)** — All services register with Eureka; the gateway routes via `lb://service-name` for client-side load balancing
- **Centralized Configuration** — Spring Cloud Config Server manages environment-specific properties
- **Feign Clients with Circuit Breaker** — Inter-service communication using OpenFeign with fallback support (e.g., `GarageClientFallback`, `PaymentClientFallback`)
- **Single-Table Inheritance** — The `User` entity uses JPA's `SINGLE_TABLE` strategy with a `role` discriminator column for `Admin`, `Mechanic`, and `VehicleOwner`

---

## 🧩 Microservices

### 1. `api-gateway` — Port 8080
The reactive Spring Cloud Gateway acting as the platform's front door.
- JWT token validation on all protected routes
- Injects `X-User-Id`, `X-User-Role`, `X-Username` headers into downstream requests
- Eureka-powered dynamic routing with lowercase service IDs
- Global CORS policy (`*`) for frontend access

### 2. `user-service` — Port 8081
Manages all authentication and user identity.
- JWT-based registration and login for CUSTOMER (VehicleOwner), SUPPLIER (Mechanic), and ADMIN
- Mechanic registration auto-triggers garage creation via Feign call to `garage-service`
- Admin endpoints for approving/disabling mechanics and managing vehicle owners
- Single-Table Inheritance JPA model for all user types
- `DataInitializer` seeds a default admin account on startup

### 3. `garage-service` — Port 8082
Manages garage profiles and service offerings.
- Full CRUD for garage profiles (name, address, specializations, operating hours)
- Service catalogue management (add/update/remove service offerings)
- Search by name, location query, or specialization
- Admin approval workflow to activate/deactivate garages
- Internal endpoint consumed by `user-service` during mechanic registration

### 4. `booking-service` — Port 8083
The core transactional service managing the service lifecycle.
- Customers create bookings for a garage service
- Full booking status lifecycle: `PENDING → CONFIRMED → IN_PROGRESS → COMPLETED → CANCELLED`
- Suppliers can add spare parts to a booking (tracked as `BookingPart`)
- Bill completion triggers payment creation via Feign call to `payment-service`
- Role-based access enforcement at the controller level

### 5. `payment-service` — Port 8085
Handles payment records for completed service bookings.
- Creates payment records upon booking completion
- Tracks payment status (`PENDING`, `PAID`)
- Customers can retrieve their payment history
- Exposes an internal endpoint for the booking service to create payments

### 6. `eureka-server` — Port 8761
Netflix Eureka service registry. All services self-register, enabling dynamic discovery and load-balanced inter-service calls.

### 7. `config-server` — Port 8888
Spring Cloud Config Server providing centralized, externalized configuration. Services pull their properties at startup with retry/fallback support.

---

## 💻 Technology Stack

| Layer | Technology |
|---|---|
| **Language** | Java 17 |
| **Framework** | Spring Boot 3.2.3 |
| **Cloud** | Spring Cloud 2023.0.0 (Eureka, Config, Gateway, OpenFeign) |
| **Security** | Spring Security + JWT (JJWT) |
| **ORM** | Spring Data JPA / Hibernate |
| **Database** | MySQL 8.0 |
| **Frontend** | AngularJS 1.x, HTML5, CSS3 |
| **Build** | Apache Maven (multi-module) |
| **Containerization** | Docker, Docker Compose |
| **Code Generation** | Lombok |
| **Image Build** | Jib Maven Plugin, Paketo Buildpacks |
| **API Testing** | Postman (collection included) |

---

## ✨ Features by Role

### 🙋 Customer (Vehicle Owner)
- Register with full vehicle details (make, model, year, fuel type, registration number)
- Browse and search all active garages
- View garage profiles with service offerings and operating hours
- Create, view, and cancel service bookings
- Track booking status in real-time
- View payment history and pay pending bills

### 🔧 Supplier (Mechanic / Garage Owner)
- Register as a mechanic with garage name, address, specializations, and certifications
- Garage profile created automatically on registration
- Manage garage profile, operating hours, and service catalogue
- View and manage incoming bookings
- Confirm, start, and complete bookings
- Add spare parts to bookings during service
- Mark bookings as complete to trigger bill generation

### 🛡️ Admin
- Approve or reject mechanic registrations
- Activate / deactivate garages and user accounts
- View all customers, mechanics, garages, and bookings across the platform
- Full administrative dashboard

---

## 📡 API Reference

All requests route through the API Gateway at `http://localhost:8080`. Protected endpoints require a `Bearer` JWT token in the `Authorization` header.

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | None | Register as CUSTOMER or SUPPLIER |
| `POST` | `/api/auth/login` | None | Login and receive a JWT token |

**Register as CUSTOMER:**
```json
{
  "username": "john_doe",
  "password": "secret123",
  "firstName": "John",
  "lastName": "Doe",
  "mobileNumber": "9876543210",
  "role": "CUSTOMER",
  "vehicleNumber": "MH12AB1234",
  "vehicleMake": "Maruti",
  "vehicleModel": "Swift",
  "vehicleYear": 2020,
  "fuelType": "PETROL"
}
```

**Register as SUPPLIER:**
```json
{
  "username": "mechanic_raj",
  "password": "garage123",
  "firstName": "Raj",
  "lastName": "Sharma",
  "mobileNumber": "9123456789",
  "role": "SUPPLIER",
  "garageName": "Raj's Auto Works",
  "garageAddress": "Pune, MH",
  "specializations": ["ENGINE", "BRAKES"],
  "experienceYears": 8
}
```

### Garages — `/api/garages`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/garages` | None | List all active garages |
| `GET` | `/api/garages/{id}` | None | Get garage by ID |
| `GET` | `/api/garages/search?q=` | None | Search garages by name or location |
| `GET` | `/api/garages/specialization/{spec}` | None | Filter by specialization |
| `PUT` | `/api/garages/my/profile` | SUPPLIER | Update own garage profile |
| `PUT` | `/api/garages/my/hours` | SUPPLIER | Update operating hours |
| `POST` | `/api/garages/my/services` | SUPPLIER | Add a service offering |
| `DELETE` | `/api/garages/my/services/{id}` | SUPPLIER | Remove a service offering |
| `PUT` | `/api/garages/{id}/approve` | ADMIN | Approve a garage |
| `PUT` | `/api/garages/{id}/deactivate` | ADMIN | Deactivate a garage |

### Bookings — `/api/bookings`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | CUSTOMER | Create a new booking |
| `GET` | `/api/bookings/my` | CUSTOMER | Get own bookings |
| `GET` | `/api/bookings/{id}` | CUSTOMER/SUPPLIER/ADMIN | Get booking details |
| `DELETE` | `/api/bookings/{id}` | CUSTOMER | Cancel a booking |
| `GET` | `/api/bookings/incoming` | SUPPLIER | View incoming bookings |
| `PUT` | `/api/bookings/{id}/confirm` | SUPPLIER | Confirm a booking |
| `PUT` | `/api/bookings/{id}/start` | SUPPLIER | Mark as In Progress |
| `POST` | `/api/bookings/{id}/parts` | SUPPLIER | Add a spare part |
| `PUT` | `/api/bookings/{id}/complete` | SUPPLIER | Complete and generate bill |
| `GET` | `/api/bookings/all` | ADMIN | View all bookings |

### Payments — `/api/payments`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/payments/my` | CUSTOMER | Get own payments |
| `POST` | `/api/payments/{id}/pay` | CUSTOMER | Pay a pending bill |

### Admin — `/api/admin`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/mechanics` | ADMIN | List all mechanics |
| `GET` | `/api/admin/customers` | ADMIN | List all customers |
| `PUT` | `/api/admin/mechanics/{id}/verify` | ADMIN | Verify a mechanic |
| `PUT` | `/api/admin/mechanics/{id}/disable` | ADMIN | Disable a mechanic |
| `POST` | `/api/admin/create` | ADMIN | Create a new admin |

---

## 🚀 Getting Started

### Prerequisites

- Docker & Docker Compose
- Java 17
- Maven 3.8+

### Option 1: Docker Compose (Recommended)

Spin up the **entire platform** — all microservices, MySQL, and Jenkins — with a single command:

```bash
git clone <repo-url>
cd project4-autoserve-vishal-rishav-sandhya-master

docker compose up --build -d
```

This starts all containers on the `autoserve-net` bridge network:

| Service | URL |
|---|---|
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |
| Config Server | http://localhost:8888 |
| User Service | http://localhost:8081 |
| Garage Service | http://localhost:8082 |
| Booking Service | http://localhost:8083 |
| Payment Service | http://localhost:8085 |
| Jenkins | http://localhost:9090 |
| MySQL | localhost:3307 |

> ⏳ Allow ~60 seconds for MySQL to become healthy before the business services start.

### Option 2: Local Development

Build all Maven modules from the root:

```bash
mvn clean package -DskipTests
```

Start each service individually (ensure MySQL is running first):

```bash
# In separate terminals:
java -jar eureka-server/target/*.jar
java -jar config-server/target/*.jar
java -jar user-service/target/*.jar
java -jar garage-service/target/*.jar
java -jar booking-service/target/*.jar
java -jar payment-service/target/*.jar
java -jar api-gateway/target/*.jar
```

### Accessing the Frontend

Open the `frontend/index.html` file directly in a browser, or serve it with any static file server:

```bash
cd frontend
npx serve .
```

## 📁 Project Structure

```
project4-autoserve-vishal-rishav-sandhya-master/
│
├── pom.xml                          # Parent multi-module Maven POM
├── docker-compose.yml               # Full stack orchestration
├── Jenkinsfile                      # CI/CD pipeline definition
│
├── api-gateway/                     # Spring Cloud Gateway (Port 8080)
│   └── src/main/java/com/autoserve/
│       └── security/                # JWT filter, JwtService, SecurityConfig
│
├── user-service/                    # Auth & User Management (Port 8081)
│   └── src/main/java/com/autoserve/
│       ├── controller/              # AuthController, AdminController
│       ├── entity/                  # User (abstract), VehicleOwner, Mechanic, Admin
│       ├── enums/                   # Role, FuelType
│       ├── security/                # JwtService, JwtAuthenticationFilter
│       └── config/                  # SecurityConfig, DataInitializer
│
├── garage-service/                  # Garage Management (Port 8082)
│   └── src/main/java/com/autoserve/
│       ├── controller/              # GarageController
│       ├── entity/                  # Garage, ServiceOffering
│       └── enums/                   # ServiceType (MAINTENANCE, REPAIR, INSPECTION, CLEANING)
│
├── booking-service/                 # Booking Lifecycle (Port 8083)
│   └── src/main/java/com/autoserve/
│       ├── controller/              # BookingController
│       ├── entity/                  # Booking, BookingPart
│       ├── enums/                   # BookingStatus, PaymentStatus
│       └── client/                  # GarageClient, PaymentClient (Feign + Fallbacks)
│
├── payment-service/                 # Payment Processing (Port 8085)
│   └── src/main/java/com/autoserve/
│       ├── controller/              # PaymentController
│       └── entity/                  # Payment
│
├── eureka-server/                   # Service Discovery (Port 8761)
├── config-server/                   # Centralized Configuration (Port 8888)
│
├── frontend/                        # AngularJS Single-Page Application
│   ├── app.js                       # Module, routing, auth guards
│   ├── index.html                   # Shell HTML
│   ├── controllers/                 # adminController, authController, bookingController,
│   │                                #   garageController, paymentController
│   ├── views/                       # 14 HTML view templates
│   │   ├── login.html / register.html
│   │   ├── garages.html / garage-detail.html
│   │   ├── my-bookings.html / incoming-bookings.html
│   │   ├── my-garage.html / my-payments.html
│   │   └── admin-*.html (dashboard, garages, customers, mechanics, bookings, management)
│   └── css/style.css
│
└── postman/
    └── AutoServe API.postman_collection.json
```

---

## 🗄️ Database Schema

AutoServe uses **four isolated MySQL databases**, one per business service:

### `user_db` (user-service)
```
users (SINGLE_TABLE)
├── id, username, password, first_name, last_name, mobile_number
├── role (discriminator: CUSTOMER | SUPPLIER | ADMIN)
├── account_enabled, created_at
│
├── [CUSTOMER columns] vehicle_number, vehicle_make, vehicle_model, vehicle_year, fuel_type
└── [SUPPLIER columns] garage_name, garage_address, specializations, certifications,
                        experience_years, verified, rating
```

### `garage_db` (garage-service)
```
garages
├── id, mechanic_id, name, address, specialization, is_active
├── opening_time, closing_time, rating

service_offerings
└── id, garage_id, service_type, name, description, price, duration_minutes, is_active
```

### `booking_db` (booking-service)
```
bookings
├── id, customer_id, garage_id, service_offering_id
├── status (PENDING|CONFIRMED|IN_PROGRESS|COMPLETED|CANCELLED)
├── scheduled_date, total_amount, payment_status

booking_parts
└── id, booking_id, part_name, quantity, unit_price
```

### `payment_db` (payment-service)
```
payments
└── id, booking_id, customer_id, amount, status (PENDING|PAID), created_at
```

---

## 📬 Postman Collection

A complete **Postman collection** is included at:

```
postman/AutoServe API.postman_collection.json
```

Import this into Postman to get pre-built requests for every API endpoint, organized by service. Set your `base_url` environment variable to `http://localhost:8080` and the `token` variable with the JWT returned from login.

---

## 🔐 Security Design

- **JWT tokens** are generated by `user-service` on login/registration and validated by the `api-gateway` on every request
- The gateway propagates identity downstream via custom headers — downstream services do **not** re-validate tokens
- Role-based access control is enforced at the controller level via header inspection (`X-User-Role`)
- Passwords are encoded with BCrypt
- Token expiry: **24 hours** (86400000 ms)

---

## 🛠️ Service Ports Summary

| Service | Port |
|---|---|
| API Gateway | `8080` |
| User Service | `8081` |
| Garage Service | `8082` |
| Booking Service | `8083` |
| Payment Service | `8085` |
| Eureka Server | `8761` |
| Config Server | `8888` |
| Jenkins | `9090` |
| MySQL | `3307` (host) → `3306` (container) |

---
<p align="center">
  Built with ☕ Java, 🌱 Spring Boot & ❤️ by <strong>Vishal Kesalapure</strong>, <strong>Rishav Choudhary</strong> & <strong>Sandhya Yankikar</strong>
</p>
