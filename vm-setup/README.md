# Zephyr Platform - VM Setup Files

This directory contains all the necessary files to set up a production-ready multi-tenant deployment platform on a single VM.

## 📁 Directory Structure

```
vm-setup/
├── 01-initial-setup.sh          # Initial VM configuration script
├── docker-compose.yml           # Main production compose file
├── env-template.txt             # Environment variables template
├── SETUP_GUIDE.md              # Complete setup documentation
├── README.md                   # This file
├── deployer/                   # Dynamic deployment API service
│   ├── server.js              # Main API server
│   ├── package.json           # Node.js dependencies
│   ├── Dockerfile             # Container image definition
│   └── .dockerignore          # Docker build exclusions
└── sql/                        # Database schemas
    └── init-deployments-table.sql  # Deployments tracking table

```

## 🎯 What This Setup Provides

### Core Features

1. **Traefik Reverse Proxy**
   - Automatic HTTPS with Let's Encrypt
   - Dynamic routing based on subdomains
   - HTTP to HTTPS redirection
   - Built-in dashboard

2. **Deployer API**
   - RESTful API for container deployment
   - Dynamic subdomain routing
   - Container lifecycle management (start/stop/delete)
   - Log viewing
   - Deployment tracking with PostgreSQL

3. **Infrastructure**
   - Docker and Docker Compose
   - Optimized for 8GB RAM
   - Firewall configuration
   - Log rotation
   - Swap space with low swappiness

### Architecture

```
                                  ┌─────────────┐
                                  │   Internet  │
                                  └──────┬──────┘
                                         │
                                         │ DNS
                                         ▼
                              ┌──────────────────┐
                              │  VM Public IP    │
                              │  (Ports 80/443)  │
                              └────────┬─────────┘
                                       │
                         ┌─────────────▼─────────────┐
                         │       Traefik Proxy       │
                         │  (Auto HTTPS/Routing)     │
                         └─────────────┬─────────────┘
                                       │
                    ┏━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━━━━━━━━┓
                    ▼                                      ▼
          ┌──────────────────┐              ┌──────────────────────┐
          │  Deployer API    │              │   User Containers    │
          │ deploy.domain    │              │  *.domain.com        │
          │                  │              │                      │
          │  - Create apps   │              │  - app1.domain.com   │
          │  - Stop/Start    │              │  - app2.domain.com   │
          │  - Delete        │              │  - ...               │
          │  - View logs     │              │                      │
          └──────────────────┘              └──────────────────────┘
                    │
                    │ (Optional)
                    ▼
          ┌──────────────────┐
          │  Neon PostgreSQL │
          │  (Deployments DB)│
          └──────────────────┘
```

## 🚀 Quick Start

### 1. Copy Files to VM

```bash
# From your local machine
scp -r vm-setup/ user@YOUR_VM_IP:/home/user/

# On the VM
cd ~/vm-setup
```

### 2. Run Initial Setup

```bash
chmod +x 01-initial-setup.sh
./01-initial-setup.sh

# Re-login to apply Docker group
exit
# SSH back in
```

### 3. Deploy the Platform

```bash
# Create deployment directory
sudo mkdir -p /opt/zephyr
sudo chown -R $USER:$USER /opt/zephyr

# Copy files
cp -r ~/vm-setup/docker-compose.yml /opt/zephyr/
cp -r ~/vm-setup/deployer /opt/zephyr/
cp ~/vm-setup/env-template.txt /opt/zephyr/.env

# Configure environment
cd /opt/zephyr
nano .env  # Edit with your values

# Start services
docker compose up -d

# Check status
docker compose ps
docker compose logs -f
```

## 📋 Configuration Checklist

Before deploying, ensure you have:

- [ ] VM with Ubuntu 22.04 (8GB RAM recommended)
- [ ] Public IP address or domain name
- [ ] DNS records configured (wildcard `*.domain.com` recommended)
- [ ] Neon PostgreSQL database URL (optional)
- [ ] Email address for Let's Encrypt
- [ ] SSH access to the VM

## 🔐 Security Notes

- **API Token**: Generate with `openssl rand -hex 32`
- **Firewall**: Only ports 80, 443, and 22 (optional) are open
- **Docker Socket**: Deployer has access - secure the API endpoint
- **HTTPS**: All traffic is encrypted via Let's Encrypt
- **Basic Auth**: Configure for Traefik dashboard

## 📖 Documentation

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for:
- Detailed installation steps
- DNS configuration
- API usage examples
- Deploying applications
- Troubleshooting
- Maintenance procedures

## 🔧 API Endpoints

### Deploy a Container
```bash
POST /deploy
Authorization: Bearer YOUR_TOKEN
{
  "subdomain": "myapp",
  "image": "nginx:alpine",
  "internalPort": 80,
  "env": {"KEY": "value"}
}
```

### List Deployments
```bash
GET /deployments
Authorization: Bearer YOUR_TOKEN
```

### Stop/Start/Delete
```bash
POST /deployments/{subdomain}/stop
POST /deployments/{subdomain}/start
DELETE /deployments/{subdomain}
Authorization: Bearer YOUR_TOKEN
```

### View Logs
```bash
GET /deployments/{subdomain}/logs?lines=100
Authorization: Bearer YOUR_TOKEN
```

## 🐛 Troubleshooting

### Check Service Status
```bash
cd /opt/zephyr
docker compose ps
docker compose logs deployer
docker compose logs traefik
```

### Restart Services
```bash
docker compose restart
# or specific service
docker compose restart deployer
```

### Clean Up
```bash
docker system prune -a --volumes
```

## 📦 Example Deployments

### Static Website (Nginx)
```bash
curl -X POST https://deploy.yourdomain.com/deploy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "site1",
    "image": "nginx:alpine",
    "internalPort": 80
  }'
```

### Node.js API
```bash
curl -X POST https://deploy.yourdomain.com/deploy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "api",
    "image": "node:18-alpine",
    "internalPort": 3000,
    "env": {
      "DATABASE_URL": "postgres://...",
      "NODE_ENV": "production"
    }
  }'
```

## 🎓 Learning Resources

- **Docker**: https://docs.docker.com/get-started/
- **Traefik**: https://doc.traefik.io/traefik/
- **Docker Compose**: https://docs.docker.com/compose/
- **Let's Encrypt**: https://letsencrypt.org/getting-started/

## 💡 Tips

1. Use wildcard DNS for automatic subdomain routing
2. Keep Docker images small (use Alpine variants)
3. Monitor disk space regularly
4. Set up automated backups for critical data
5. Use Docker networks for service isolation
6. Implement resource limits for containers if needed

## 🔄 Updates and Maintenance

```bash
# Update platform services
cd /opt/zephyr
docker compose pull
docker compose up -d

# Update user deployments
# Use the API to redeploy with new image tags
```

## 📞 Support

For detailed information, see:
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Complete setup instructions
- [../project_context.md](../project_context.md) - Project overview
- [../azure-functions-vm-context.md](../azure-functions-vm-context.md) - Azure deployment info

---

Built for the Zephyr platform - Multi-cloud deployment and monitoring system



