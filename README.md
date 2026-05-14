# ShopFleet Users Service

User authentication and profile management for ShopFleet.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Create new user account |
| POST | `/login` | Authenticate and get JWT |
| GET | `/profile` | Get current user profile |
| GET | `/health` | Service health check |

## Authentication

Uses JWT tokens. Include in requests:

```
Authorization: Bearer <token>
```

## Development

```bash
npm install
npm run dev
```

Runs on port 3001 by default.

## Part of ShopFleet

This service handles user identity for the ShopFleet microservices demo.
