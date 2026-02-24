# pump-ingestion-service

## Indexing Strategy for Dynamic Sensor Data

Webhook Reliability and Retry

When a reading contains `status: "CRITICAL"`, the service asynchronously triggers a POST to the configured webhook URL (e.g., an ERP endpoint). If the webhook fails (e.g., ERP is down), a retry mechanism with exponential backoff is used. Failed jobs are retried up to 5 times before being logged as dead letters. In production, a persistent queue (RabbitMQ, Redis, etc.) should be used to guarantee delivery and durability across service restarts.

## SAML/OIDC Integration Theory

This service uses MongoDB for schema-less storage of pump sensor readings. Each reading document contains `tenantId`, `pumpId`, and a flexible `metrics` object for arbitrary sensor data, along with a required ISO `timestamp`.

To ensure efficient queries by customer, pump, and time, a compound index is created on `{ tenantId, pumpId, timestamp }`. This allows fast retrieval of readings for a specific customer and pump within a time range, regardless of the dynamic fields in `metrics`. For large-scale deployments, consider using MongoDB time-series collections for even better performance and storage efficiency.

##

For large enterprise clients, integrating SAML or OIDC enables Single Sign-On (SSO) with their identity provider (IdP). In SAML, the handshake involves redirecting the user to the IdP for authentication. The IdP returns a signed SAML assertion to the service, which validates the signature and extracts user identity. In OIDC (built on OAuth2), the service redirects the user to the IdP, which authenticates and returns an authorization code. The service exchanges this code for an ID token (JWT), which is validated for user info and claims. Both approaches ensure secure, federated authentication and can be integrated with role-based access control in the SaaS platform.

# env variable details

PORT
MONGO_URI
DB_NAME
WEBHOOK_URL=https://webhook.site/your-mock-url
LOG_LEVEL=info
