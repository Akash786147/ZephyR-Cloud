# Zephyr Deployer API

A production-ready API service for dynamic Docker container deployment with automatic HTTPS routing via Traefik.

## Architecture

This application follows a layered architecture pattern:

```
src/
├── config/          # Configuration and initialization
│   ├── database.js  # Database connection setup
│   ├── docker.js    # Docker client setup
│   └── env.js       # Environment variables and validation
│
├── schema/          # Database schemas (Drizzle ORM)
│   ├── deployments.schema.js
│   └── index.js
│
├── repositories/    # Data access layer
│   └── deployment.repository.js
│
├── services/        # Business logic layer
│   ├── docker.service.js       # Docker operations
│   └── deployment.service.js   # Deployment orchestration
│
├── controllers/     # Request handlers
│   ├── deployment.controller.js
│   └── health.controller.js
│
├── routes/          # Route definitions
│   ├── deployment.routes.js
│   ├── health.routes.js
│   └── index.js
│
├── middlewares/     # Express middlewares
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   └── validation.middleware.js
│
├── utils/           # Helper functions
│   └── helpers.js
│
├── app.js           # Express app setup
└── server.js        # Server entry point
```

## Layers Explanation

### Config Layer
- **Purpose**: Initialize and configure external services
- **Files**: Database, Docker, Environment
- **Responsibility**: Connection management and validation

### Schema Layer
- **Purpose**: Define database structure using Drizzle ORM
- **Files**: Table definitions
- **Responsibility**: Type-safe database schemas

### Repository Layer
- **Purpose**: Abstract data access operations
- **Files**: CRUD operations for each entity
- **Responsibility**: Database queries and transactions

### Service Layer
- **Purpose**: Implement business logic
- **Files**: Orchestration of multiple operations
- **Responsibility**: Business rules, validations, complex operations

### Controller Layer
- **Purpose**: Handle HTTP requests and responses
- **Files**: Request validation, response formatting
- **Responsibility**: HTTP layer, calling services

### Routes Layer
- **Purpose**: Define API endpoints
- **Files**: Route configurations
- **Responsibility**: URL mapping, middleware application

### Middleware Layer
- **Purpose**: Request/response processing
- **Files**: Authentication, validation, error handling
- **Responsibility**: Cross-cutting concerns

### Utils Layer
- **Purpose**: Reusable helper functions
- **Files**: Common utilities
- **Responsibility**: Pure functions, formatters, validators

## API Endpoints

### Health & Status
```
GET  /health              - Health check (public)
GET  /stats               - System statistics (auth required)
```

### Deployments
```
POST   /deploy            - Deploy new container
GET    /deployments       - List all deployments
GET    /deployments/:sub  - Get deployment details
POST   /deployments/:sub/start   - Start deployment
POST   /deployments/:sub/stop    - Stop deployment
DELETE /deployments/:sub  - Delete deployment
GET    /deployments/:sub/logs    - Get container logs
GET    /deployments/:sub/history - Get deployment history
```

## Environment Variables

```bash
# Required
BASE_DOMAIN=example.com
DEPLOYER_API_TOKEN=your-secure-token

# Database (optional but recommended)
DATABASE_URL=postgres://user:pass@host/db?sslmode=require

# Optional
PORT=4000
NODE_ENV=production
CERT_RESOLVER=le
DOCKER_SOCKET=/var/run/docker.sock
```

## Development

### Install Dependencies
```bash
npm install
```

### Run in Development
```bash
npm run dev
```

### Database Migrations
```bash
# Generate migrations
npm run db:generate

# Push schema to database
npm run db:push

# Open Drizzle Studio
npm run db:studio
```

## Production Deployment

### Using Docker Compose (Recommended)
The service is automatically deployed as part of the Zephyr platform stack. See `../docker-compose.yml`.

### Standalone Docker
```bash
docker build -t zephyr-deployer .
docker run -d \
  -e BASE_DOMAIN=example.com \
  -e DEPLOYER_API_TOKEN=your-token \
  -e DATABASE_URL=postgres://... \
  -v /var/run/docker.sock:/var/run/docker.sock \
  --network zephyr-network \
  zephyr-deployer
```

## Usage Examples

### Deploy a Container
```bash
curl -X POST https://deploy.example.com/deploy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "myapp",
    "image": "nginx:alpine",
    "internalPort": 80,
    "env": {
      "ENV_VAR": "value"
    }
  }'
```

### List Deployments
```bash
curl https://deploy.example.com/deployments \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Stop/Start Deployment
```bash
curl -X POST https://deploy.example.com/deployments/myapp/stop \
  -H "Authorization: Bearer YOUR_TOKEN"

curl -X POST https://deploy.example.com/deployments/myapp/start \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### View Logs
```bash
curl https://deploy.example.com/deployments/myapp/logs?lines=100 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Delete Deployment
```bash
curl -X DELETE https://deploy.example.com/deployments/myapp \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Security

- **Authentication**: Bearer token authentication on all protected endpoints
- **Docker Socket**: Service has access to Docker socket - secure the API
- **Database**: Uses Drizzle ORM for SQL injection protection
- **Validation**: Input validation on all endpoints
- **Error Handling**: Structured error responses, no sensitive data leakage

## Features

- ✅ Dynamic container deployment
- ✅ Automatic HTTPS with Traefik
- ✅ PostgreSQL persistence with Drizzle ORM
- ✅ Deployment history and audit logs
- ✅ Container lifecycle management
- ✅ Real-time container status
- ✅ Log streaming
- ✅ Health checks
- ✅ Clean architecture (MVC pattern)
- ✅ Type-safe database operations
- ✅ Error handling and validation
- ✅ Async/await throughout
- ✅ Graceful shutdown

## Testing

```bash
# Health check
curl http://localhost:4000/health

# Should return: {"status":"ok",...}
```

## Troubleshooting

### Database connection issues
- Verify `DATABASE_URL` is correct
- Check Neon database is accessible
- Review logs for connection errors

### Docker socket permission denied
- Ensure service has access to `/var/run/docker.sock`
- Check Docker socket permissions
- Run with appropriate user/group

### Container not starting
- Check Docker image is valid and accessible
- Verify port is not already in use
- Review container logs

## Contributing

Follow these patterns when adding features:

1. **New Route**: Add to `routes/`, create controller method
2. **New Service**: Add to `services/`, use in controller
3. **Database Operation**: Add to `repositories/`
4. **Validation**: Add to `middlewares/validation.middleware.js`
5. **Helper Function**: Add to `utils/helpers.js`

## License

Part of the Zephyr platform project.


