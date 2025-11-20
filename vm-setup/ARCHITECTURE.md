# Zephyr Platform - Architecture Documentation

## Overview

The Zephyr platform is a multi-tenant container deployment system that allows users to deploy Docker containers with automatic HTTPS routing, subdomain management, and full lifecycle control.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ DNS (*.example.com)
                     ▼
         ┌───────────────────────────┐
         │     VM (Ubuntu 22.04)     │
         │        8GB RAM            │
         │   Ports: 80, 443, 22      │
         └───────────┬───────────────┘
                     │
        ┌────────────▼────────────┐
        │   Traefik Proxy (v3.0)  │
        │  - Auto HTTPS (Let's    │
        │    Encrypt)              │
        │  - Dynamic routing       │
        │  - Load balancing        │
        └────────────┬────────────┘
                     │
      ┌──────────────┼──────────────┐
      │              │              │
      ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────────┐
│ Deployer │  │   User   │  │ Monitoring   │
│   API    │  │Container │  │  (Future)    │
└────┬─────┘  └──────────┘  └──────────────┘
     │
     ├─── Docker Socket
     │    (Container Management)
     │
     └─── Neon PostgreSQL
          (Deployment Tracking)
```

## Component Architecture

### 1. Traefik Reverse Proxy

**Purpose**: HTTP/HTTPS routing and SSL termination

**Features**:
- Automatic HTTPS certificates via Let's Encrypt
- Dynamic configuration via Docker labels
- HTTP to HTTPS redirection
- Wildcard subdomain support
- WebSocket support

**Configuration**:
```yaml
Entrypoints:
  - web (port 80)
  - websecure (port 443)

Providers:
  - Docker (auto-discovery)

Certificate Resolvers:
  - Let's Encrypt HTTP challenge
```

### 2. Deployer API

**Purpose**: Container lifecycle management and orchestration

**Technology Stack**:
- Node.js 18+
- Express.js
- Drizzle ORM
- PostgreSQL (Neon)
- Dockerode

**Architecture Pattern**: Layered MVC

```
┌─────────────────────────────────────┐
│         API Layer (Routes)          │
│  - /deploy                          │
│  - /deployments                     │
│  - /health                          │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Controllers Layer              │
│  - DeploymentController             │
│  - HealthController                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│       Services Layer                │
│  - DeploymentService (orchestration)│
│  - DockerService (Docker operations)│
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│     Repositories Layer              │
│  - DeploymentRepository (DB access) │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│       Database Layer                │
│  - Drizzle ORM                      │
│  - PostgreSQL (Neon)                │
└─────────────────────────────────────┘
```

### 3. User Containers

**Purpose**: Run user applications

**Features**:
- Isolated execution environment
- Custom environment variables
- Automatic subdomain routing
- HTTPS enabled
- Resource limits (future)

**Naming Convention**: `app-{subdomain}`

**Network**: `zephyr-network` (Docker bridge)

## Data Flow

### Deployment Flow

```
1. User Request → POST /deploy
   {
     "subdomain": "myapp",
     "image": "nginx:alpine",
     "internalPort": 80,
     "env": { ... }
   }

2. Controller validates request
   ↓
3. Service checks if container exists
   ↓
4. Service pulls Docker image
   ↓
5. Service generates Traefik labels
   {
     "traefik.enable": "true",
     "traefik.http.routers.myapp.rule": "Host(`myapp.example.com`)",
     "traefik.http.routers.myapp.entrypoints": "websecure",
     "traefik.http.routers.myapp.tls.certresolver": "le",
     "traefik.http.services.myapp.loadbalancer.server.port": "80"
   }
   ↓
6. Service creates Docker container
   ↓
7. Service starts container
   ↓
8. Repository saves deployment to database
   ↓
9. Repository logs action (audit trail)
   ↓
10. Return success response with URL
```

### Request Routing Flow

```
1. User visits https://myapp.example.com
   ↓
2. DNS resolves to VM public IP
   ↓
3. Request hits Traefik on port 443
   ↓
4. Traefik checks routing rules
   ↓
5. Traefik finds container with matching host label
   ↓
6. Traefik forwards request to container:port
   ↓
7. Container processes request
   ↓
8. Response sent back through Traefik
   ↓
9. User receives response
```

## Database Schema

### Deployments Table

```sql
CREATE TABLE deployments (
  id SERIAL PRIMARY KEY,
  subdomain VARCHAR(255) UNIQUE NOT NULL,
  container_name VARCHAR(255) NOT NULL,
  image VARCHAR(500) NOT NULL,
  host VARCHAR(255) NOT NULL,
  internal_port INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  env JSONB,
  metadata JSONB,
  deployed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Deployment Logs Table

```sql
CREATE TABLE deployment_logs (
  id SERIAL PRIMARY KEY,
  deployment_id INTEGER REFERENCES deployments(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL,  -- deploy, start, stop, delete, redeploy
  status VARCHAR(50) NOT NULL,  -- success, failed
  message VARCHAR(500),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Container Metrics Table (Future)

```sql
CREATE TABLE container_metrics (
  id SERIAL PRIMARY KEY,
  deployment_id INTEGER REFERENCES deployments(id) ON DELETE CASCADE,
  cpu_usage VARCHAR(50),
  memory_usage VARCHAR(50),
  network_in VARCHAR(50),
  network_out VARCHAR(50),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Security Architecture

### Authentication
- **API Token**: Bearer token authentication
- **Token Storage**: Environment variable
- **Token Validation**: Middleware on all protected routes

### Network Security
- **Firewall**: UFW enabled (22, 80, 443 only)
- **SSH**: Key-based authentication only
- **Public Exposure**: Only HTTP/HTTPS exposed
- **Container Network**: Isolated Docker bridge

### Application Security
- **Input Validation**: All endpoints
- **SQL Injection**: Protected by Drizzle ORM
- **Error Handling**: No sensitive data in responses
- **Docker Socket**: Limited to deployer service
- **HTTPS**: Enforced for all traffic

### Best Practices
1. Rotate API tokens regularly
2. Use Azure Bastion instead of public SSH
3. Enable database SSL
4. Implement rate limiting (future)
5. Add RBAC for multi-user support (future)

## Scalability Considerations

### Current Limitations (Single VM)
- Single point of failure
- Limited by VM resources (8GB RAM, CPU)
- Manual scaling required
- No load balancing between VMs

### Future Enhancements
1. **Horizontal Scaling**
   - Multiple VMs behind load balancer
   - Shared database for state
   - Container orchestration (Kubernetes)

2. **Resource Management**
   - Container CPU/memory limits
   - Automatic scaling based on load
   - Resource quotas per user

3. **High Availability**
   - Multi-region deployment
   - Database replication
   - Automatic failover

4. **Monitoring**
   - Prometheus metrics collection
   - Grafana dashboards
   - Alerting system

5. **Multi-tenancy**
   - User authentication and authorization
   - Per-user resource limits
   - Billing integration

## Deployment Strategies

### Blue-Green Deployment
```
1. Deploy new version (green)
2. Run health checks
3. Switch traffic to green
4. Keep blue for rollback
5. Remove blue after validation
```

### Rolling Updates
```
1. Update deployer API first
2. Test with single deployment
3. Gradually update user containers
4. Monitor for errors
5. Rollback if needed
```

## Monitoring and Observability

### Current Implementation
- Health check endpoint (`/health`)
- Deployment logs in database
- Docker container logs
- System stats endpoint (`/stats`)

### Future Enhancements
- **Metrics**: Prometheus + Grafana
- **Logging**: ELK stack or Loki
- **Tracing**: OpenTelemetry
- **Alerting**: PagerDuty integration
- **Uptime**: External monitoring service

## Technology Choices

### Why Node.js?
- Async I/O for container operations
- Rich Docker ecosystem (dockerode)
- Fast development cycle
- Good TypeScript support

### Why Drizzle ORM?
- Type-safe queries
- Lightweight and fast
- Good migration support
- PostgreSQL-first design

### Why Traefik?
- Dynamic configuration
- Docker-native
- Automatic HTTPS
- No configuration files needed

### Why PostgreSQL (Neon)?
- Serverless (no management)
- Good performance
- JSONB support
- Strong consistency

### Why Docker?
- Container isolation
- Easy deployment
- Resource management
- Large ecosystem

## Development Workflow

### Local Development
```bash
1. Clone repository
2. npm install
3. Copy .env.example to .env
4. Update environment variables
5. npm run dev
```

### Testing
```bash
1. Unit tests (future)
2. Integration tests (future)
3. Manual API testing with curl
4. Health check validation
```

### Deployment
```bash
1. Build Docker image
2. Push to registry (optional)
3. Deploy via docker-compose
4. Verify health endpoint
5. Test deployment API
```

## Maintenance

### Regular Tasks
- Update Docker images
- Rotate API tokens
- Review deployment logs
- Monitor disk space
- Check certificate renewal
- Update dependencies

### Backup Strategy
- Database: Neon automatic backups
- Volumes: Manual snapshots
- Configuration: Version control
- Certificates: Auto-renew (Let's Encrypt)

## Troubleshooting

### Common Issues
1. **Certificate not issued**: DNS not propagated, check Traefik logs
2. **Container won't start**: Image pull failed, check Docker logs
3. **Database connection failed**: Check DATABASE_URL, network
4. **Port already in use**: Stop conflicting container
5. **Out of disk space**: Prune unused images and containers

### Debug Commands
```bash
# Check container status
docker ps -a

# View logs
docker compose logs -f deployer
docker logs app-myapp

# Check Traefik routing
docker compose exec traefik cat /etc/traefik/traefik.yml

# Database connection test
psql $DATABASE_URL -c "SELECT 1"

# Disk usage
df -h
docker system df
```

---

**Last Updated**: November 2024  
**Version**: 1.0.0  
**Maintainers**: Zephyr Platform Team


