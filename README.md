# Collecto API — Technical Test (Node.js + Express + TypeScript + Sequelize + MySQL + JWT + Redis)

Backend that implements the requested scope using only the required stack (no Docker or extra frameworks).

## Features

- **POST /login** — issues JWT (HS256) with expiration and issuer/audience checks.
- **GET /products** — returns totals, available and sold shares. JWT required.
- **POST /purchase** — DB transaction + row locking (FOR UPDATE), supports partial purchase when request exceeds availability, debits user balance, and records a transaction.
- **GET /user/collection** — aggregated holdings by product. Cached in Redis (TTL 60s). Cache is invalidated after a successful purchase.
- Sequelize migrations & seeders (users, products, product_shares, transactions). Seed user: demo@collecto.test / secret123.

> Dev-only helper: `POST /signup` exists to create users via Postman during development. Remove/disable before submission if the scope forbids signup.

## Technologies

- Node.js, Express, TypeScript
- Sequelize (MySQL) + sequelize-cli
- JSON Web Token (jsonwebtoken) + bcryptjs
- Redis (node-redis)
- dotenv

## Getting Started

1) Install dependencies
```
npm install
```

2) Environment
- Copy `.env.example` to `.env` and fill values (App, DB, JWT, Redis).

3) Create database (Workbench or CLI)
```
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS collecto_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

4) Run migrations & seeders
```
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

5) Start Redis (example on macOS/Homebrew)
```
brew services start redis
redis-cli ping
```

6) Run the app
```
npm run dev
```
Expected logs: Database connection established; Redis connected; Server running on http://localhost:3000

## Security Notes

- All business endpoints require Bearer JWT; missing/expired tokens => 401.
- The backend always derives the user from the token’s subject (sub) => req.user.id. Any userId provided by clients is ignored.
- Tokens are validated for signature, expiration (exp), issuer (iss) and audience (aud).

## API Reference (JWT required unless stated)

### Health (public)
GET /health
- 200: `{ "status": "ok" }`

### Auth
POST /login (public)
- Body:
```
{ "email": "demo@collecto.test", "password": "secret123" }
```
- 200:
```
{ "token": "...", "expiresIn": "1h", "user": { "id": 1, "name": "Demo User", "email": "demo@collecto.test" } }
```

### Products
GET /products
- 200 (example):
```
[
  {
    "id": 1,
    "name": "Art Piece A",
    "description": "Limited edition print",
    "total_value": "5000.00",
    "total_shares": 100,
    "share_price": "50.00",
    "available_shares": 95,
    "sold_shares": 5
  }
]
```

### Purchase (Transaction + Lock + Partial)
POST /purchase
- Body:
```
{ "productId": 1, "quantity": 3 }
```
- 201: full purchase
- 206: partial (not enough shares to fulfill the request fully)
- 409: none available
- 400: invalid quantity / insufficient balance
- 201 example:
```
{ "productId": 1, "requested": 3, "purchased": 3, "partial": false, "totalPaid": "150.00", "balance": "9850.00", "shareIds": [123,124,125] }
```

### User Collection (Redis cache + invalidation)
GET /user/collection
- 200 (example):
```
{
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Art Piece A",
      "description": "Limited edition print",
      "sharePrice": "50.00",
      "ownedShares": 5,
      "ownedValue": "250.00"
    }
  ],
  "totals": { "shares": 5, "value": "250.00" }
}
```
Notes: cached per user key `user:collection:<userId>`, TTL 60s. Cache is deleted after /purchase succeeds; next read is fresh and re-cached.

## Manual Testing (Postman/cURL)

Login
```
curl -s -X POST http://localhost:3000/login   -H "Content-Type: application/json"   -d '{"email":"demo@collecto.test","password":"secret123"}'
```

Products
```
TOKEN="paste_your_token_here"
curl -s http://localhost:3000/products -H "Authorization: Bearer $TOKEN" | jq
```

Purchase
```
curl -s -X POST http://localhost:3000/purchase   -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json"   -d '{"productId":1,"quantity":3}' | jq
```

Collection
```
curl -s http://localhost:3000/user/collection -H "Authorization: Bearer $TOKEN" | jq
```
