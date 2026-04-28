# Kapaz Architecture

Kapaz is a small D2C t-shirt storefront with a Next.js frontend, an Express API, and MongoDB Atlas as the data store. The frontend owns the shopping experience and navigation state; the backend owns authentication, product data, cart persistence, ownership, and inventory rules.

Runtime shape:

- Customer / seller uses the Next.js frontend.
- The frontend calls the Node.js + Express API.
- The API persists auth, products, and cart data in MongoDB Atlas.
- Authentication uses JWT access tokens plus a refresh cookie.

Authentication uses phone number plus password for v1. OTP is intentionally out of scope for this assignment.

## Run Locally

Prerequisites: Bun for the backend, Node.js/npm for the frontend, and a MongoDB database.

1. Configure the backend:

```bash
cd backend
cp .env.example .env
# Fill MONGODB_URI, JWT_ACCESS_SECRET, and JWT_REFRESH_SECRET in .env
bun install
bun run seed
bun run dev
```

2. Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The API runs on http://localhost:3001 by default.

## Demo Credentials

The seed script creates a seller account for dashboard access:

```text
Phone: +15550000000
Password: Password123!
```
