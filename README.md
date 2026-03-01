# Product Price Aggregator 🚀

A real-time product price aggregation API built with **NestJS**, **Prisma**, and **PostgreSQL**. This service collects, normalizes, and serves pricing and availability data for digital products from multiple simulated third-party providers.

## 🌟 Features

- **Real-Time Data Collection**: Background cron job fetches data every 10 seconds concurrently from 3 mock providers.
- **Normalization**: Standardizes various external API structures into a unified `Product` format.
- **Resilience**: Graceful error handling with `Promise.allSettled`.
- **Database Storage**: Uses Prisma ORM to upsert data efficiently in PostgreSQL.
- **Price History**: Tracks every price or availability change over time.
- **Stale Data Handling**: Automatically flags products as `stale` if providers stop sending updates.
- **REST Endpoints**: Filter, list, and query changes with pagination.
- **Server-Sent Events (SSE)**: Streams real-time updates to connected clients.
- **Live Dashboard**: A beautiful static HTML page that consumes the SSE endpoint.

---

## 🏗️ Architecture & Stack

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL (Dockerized)
- **ORM**: Prisma
- **External Communications**: Axios (`@nestjs/axios`)
- **Documentation**: Swagger UI (`@nestjs/swagger`)

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Docker & Docker Compose](https://www.docker.com/)

### 1. Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd product-price-aggregator/nestjs-price-aggregator
npm install
```

### 2. Environment Variables

Create a `.env` file in the project root if it doesn't exist, and add:

```env
DATABASE_URL="postgresql://admin:password@localhost:5432/price_aggregator?schema=public"
PORT=3000
```

### 3. Start the Application

The entire stack (PostgreSQL database and NestJS API) is fully Dockerized. You can spin up both by simply running:

```bash
docker-compose up -d --build
```

The server will automatically run database migrations, seed the initial mock providers, and spin up the API at `http://localhost:3000`.

---

## 📖 Accessing Documentation

### Swagger UI API Docs
Navigate to:
👉 **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

Explore the endpoints and test the API interactively.

### Real-Time Visualization (SSE Dashboard)
Navigate to:
👉 **[http://localhost:3000/index.html](http://localhost:3000/index.html)**

This simple, beautiful UI connects to our `/products/stream` Server-Sent Events endpoint and flashes rows as pricing changes happen in real-time.

---

## 🛠️ API Endpoints Summary

- `GET /products`
  - Returns a list of all products.
  - Supports queries: `?skip=0&take=10&name=foo&minPrice=10&maxPrice=100&availability=true`
- `GET /products/:id`
  - Get product details and full price history.
- `GET /products/changes?since={ISO_DATE}`
  - List all products that had a change in cost or availability since the provided timestamp.
- `GET /products/stream`
  - SSE endpoint pushing down the top 10 most recently modified products every 3 seconds.

---

## ⚖️ Trade-offs & Assumptions
- **Mock Providers**: Added randomly mutating dummy APIs inside the app under `MockProvidersModule` to avoid orchestrating multiple standalone Express servers for the assignment.
- **Event Streaming**: Opted for SSE over WebSockets as per the assignment constraints, efficiently broadcasting updates using RxJS `interval()`.
- **Database Contention**: Utilized Prisma's Interactive Transactions (`$transaction`) inside a loop to isolate each product upsert and guarantee `PriceHistory` consistency.
