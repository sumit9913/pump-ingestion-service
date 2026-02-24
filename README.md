# 🚀 pump-ingestion-service

A multi-tenant Ingestion & Integration Service for industrial pump
sensor data.

Built with:

- NodeJS
- TypeScript (Strict Mode)
- MongoDB (schema-less)
- Clean Architecture (Modular Monolith)
- Structured logging with Pino
- JWT-based API security (mocked)
- Asynchronous webhook with retry

---

# 🏗 Architecture

This service follows Clean Architecture principles
src/
├── modules/
│ └── readings/
│ ├── domain/
│ ├── application/
│ ├── ports/
│ ├── infrastructure/
│ └── presentation/
├── shared/
│ ├── middleware/
│ ├── logger/
│ └── utils/

Layers :

- Domain → Core business types
- Application → Use cases (IngestReadingUseCase)
- Ports → Interfaces (Repository, WebhookPublisher)
- Infrastructure → MongoDB + Webhook implementations
- Presentation → Express controllers & routes

This keeps the system modular and testable.

---

# 🌍 Multi-Tenant Design

Each reading includes:

- tenantId
- pumpId
- timestamp
- metrics (dynamic JSON object)

The metrics object is schema-less, allowing different pumps to send different sensor fields.

Example:

Customer A:
{
"timestamp": "2026-02-24T10:00:00Z",
"pressure": 12.4,
"temp": 48.9
}

Example (Customer B):
{
"timestamp": "2026-02-24T10:00:00Z",
"rpm": 1800,
"vibration": 0.92,
"flow_rate": 18.4
}

---

# 📌 API

POST /api/v1/pumps/:pumpId/readings

Headers:
Authorization: Bearer valid-admin-token
x-tenant-id: customer-a
Content-Type: application/json

Body (schema-less)

Must contain:
timestamp (ISO string)

All other fields are stored dynamically.

Response
{
"id": "mongo_document_id"
}

---

# 🔐 Security

JWT Middleware (Mocked)

- Requires Authorization: Bearer valid-admin-token
- Any other token returns 401 Unauthorized

This simulates token validation without full OIDC setup.

---

# 📊 Indexing Strategy

Since sensor fields vary between pumps, indexing every metric field would be inefficient and unscalable.

Instead, the service indexes only stable, queryable dimensions:
{ tenantId: 1, pumpId: 1, timestamp: -1 }
{ tenantId: 1, status: 1, timestamp: -1 }

Why this works:

- Queries are typically:
  - "Get last N readings for a pump"
  - "Get readings between time range"
  - "Get CRITICAL alerts for a tenant"
- These depend on stable keys, not dynamic metric fields.

Production Optimization

For large-scale systems:

- Use MongoDB Time-Series collections
- Promote frequently queried metrics to top-level fields
- Consider a secondary analytics pipeline for metric-heavy queries

---

# 🚨 Webhook Reliability

If payload contains "status": "CRITICAL":

The service:

1. Stores reading in MongoDB
2. Asynchronously enqueues webhook job
3. Sends POST to ERP endpoint

Retry Strategy

1. Exponential backoff
2. Max 5 attempts
3. Failed jobs logged as dead letters

Production Recommendation

For real durability:

1. Use RabbitMQ / Redis / SQS
2. Implement Outbox Pattern
3. Add Dead Letter Queue (DLQ)

---

# 📜 Structured Logging

Uses Pino logger. Each request generates a JSON log entry including a
correlation_id for traceability.

{
"correlation_id": "uuid",
"method": "POST",
"path": "/api/v1/pumps/...",
"status": 201
}

This enables:

- Cross-service traceability
- Log aggregation
- Distributed debugging

---

# 🔑 Correlation ID

- Auto-generated per request
- Can be overridden via x-correlation-id header
- Included in logs and error responses

---

# 🏢 SAML / OIDC Integration

For enterprise SSO:

OIDC Flow:

1. Redirect user to Identity Provider (IdP)
2. User authenticates
3. IdP returns authorization code
4. Service exchanges code for ID token (JWT)
5. JWT signature is validated
6. Claims used for RBAC and tenant resolution

SAML Flow:

1. Redirect to IdP
2. IdP returns signed assertion
3. Service validates signature
4. Identity extracted

This allows secure federated authentication and integration with enterprise RBAC systems.

---

# ⚙️ Environment Variables

PORT=3000
MONGO_URI=mongodb://admin:admin123@localhost:27017
DB_NAME=pump_cloud
WEBHOOK_URL=https://webhook.site/your-mock-url
LOG_LEVEL=info

---

# 🧪 Running Locally

1.  Start MongoDB (Docker)
2.  npm install
3.  npm run dev

Swagger: http://localhost:3000/api-docs

---

# 🎯 Key Design Decisions

- Modular monolith for maintainability
- Schema-less ingestion for IoT flexibility
- Stable compound indexing strategy
- Async webhook with retry logic
- Structured logging with correlation tracing
- Strict TypeScript for safety

## Indexing Strategy for Dynamic Sensor Data

Webhook Reliability and Retry

When a reading contains `status: "CRITICAL"`, the service asynchronously triggers a POST to the configured webhook URL (e.g., an ERP endpoint). If the webhook fails (e.g., ERP is down), a retry mechanism with exponential backoff is used. Failed jobs are retried up to 5 times before being logged as dead letters. In production, a persistent queue (RabbitMQ, Redis, etc.) should be used to guarantee delivery and durability across service restarts.

## SAML/OIDC Integration Theory

This service uses MongoDB for schema-less storage of pump sensor readings. Each reading document contains `tenantId`, `pumpId`, and a flexible `metrics` object for arbitrary sensor data, along with a required ISO `timestamp`.

To ensure efficient queries by customer, pump, and time, a compound index is created on `{ tenantId, pumpId, timestamp }`. This allows fast retrieval of readings for a specific customer and pump within a time range, regardless of the dynamic fields in `metrics`. For large-scale deployments, consider using MongoDB time-series collections for even better performance and storage efficiency.

##

For large enterprise clients, integrating SAML or OIDC enables Single Sign-On (SSO) with their identity provider (IdP). In SAML, the handshake involves redirecting the user to the IdP for authentication. The IdP returns a signed SAML assertion to the service, which validates the signature and extracts user identity. In OIDC (built on OAuth2), the service redirects the user to the IdP, which authenticates and returns an authorization code. The service exchanges this code for an ID token (JWT), which is validated for user info and claims. Both approaches ensure secure, federated authentication and can be integrated with role-based access control in the SaaS platform.
