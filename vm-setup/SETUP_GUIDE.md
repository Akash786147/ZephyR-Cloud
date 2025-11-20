# Zephyr Platform - Complete VM Setup Guide

This guide will help you set up a complete production-ready deployment platform on a single Ubuntu 22.04 VM with Docker, Traefik, and dynamic container deployment capabilities.

## 📋 Prerequisites

- Ubuntu 22.04 VM (8GB RAM recommended)
- Public IP address or Azure Bastion access
- Domain name with DNS access (Cloudflare recommended)
- SSH access to the VM
- Neon PostgreSQL database (optional but recommended)

## 🚀 Quick Start

### Step 1: Initial VM Setup

Connect to your VM and run the initial setup script:

```bash
# Update system packages first
sudo apt update && sudo apt -y upgrade

# Download and run the setup script
cd ~
# Copy the files from vm-setup folder to your VM, or run commands manually
chmod +x 01-initial-setup.sh
./01-initial-setup.sh

# Re-login to apply Docker group membership
exit
# SSH back in
```

### Step 2: Configure DNS

Set up DNS records pointing to your VM's public IP:

**Option A: Wildcard DNS (Recommended)**
```
Type: A
Name: *.example.com
Value: YOUR_VM_PUBLIC_IP
TTL: 300
```

**Option B: Individual Subdomains**
```
deploy.example.com → YOUR_VM_PUBLIC_IP
traefik.example.com → YOUR_VM_PUBLIC_IP
app1.example.com → YOUR_VM_PUBLIC_IP
app2.example.com → YOUR_VM_PUBLIC_IP
```

If using Cloudflare, you can keep the orange cloud (proxy) enabled.

### Step 3: Prepare Deployment Files

```bash
# Create the application directory
sudo mkdir -p /opt/zephyr
sudo chown -R $USER:$USER /opt/zephyr
cd /opt/zephyr

# Copy deployment files
# - docker-compose.yml
# - deployer/ folder with all its contents
# - .env file

# Example: using scp from your local machine
# scp -r backend/vm-setup/docker-compose.yml USER@VM_IP:/opt/zephyr/
# scp -r backend/vm-setup/deployer USER@VM_IP:/opt/zephyr/
```

### Step 4: Configure Environment

```bash
cd /opt/zephyr

# Create environment file
cat > .env <<'EOF'
ACME_EMAIL=your-email@example.com
DATABASE_URL=postgres://USER:PASSWORD@ep-XXXX.neon.tech/neondb?sslmode=require
BASE_DOMAIN=example.com
CERT_RESOLVER=le
DEPLOYER_API_TOKEN=$(openssl rand -hex 32)
EOF

# Generate a secure API token
echo "DEPLOYER_API_TOKEN=$(openssl rand -hex 32)" >> .env

# Edit the file to add your actual values
nano .env
```

### Step 5: Set Up Database (Optional)

If using PostgreSQL tracking:

```bash
# Connect to your Neon database and run the SQL schema
psql "$DATABASE_URL" -f sql/init-deployments-table.sql
```

### Step 6: Start the Platform

```bash
cd /opt/zephyr

# Pull images and start services
docker compose pull
docker compose up -d

# Check status
docker compose ps
docker compose logs -f
```

### Step 7: Verify Installation

```bash
# Check if containers are running
docker ps

# Test Traefik
curl -I http://localhost:80

# Check deployer API health
docker compose exec deployer wget -qO- http://localhost:4000/health
```

## 🎯 Using the Deployer API

### Deploy a Container

```bash
curl -X POST https://deploy.example.com/deploy \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "myapp",
    "image": "nginx:alpine",
    "internalPort": 80,
    "env": {
      "ENVIRONMENT": "production"
    }
  }'
```

This will:
1. Pull the Docker image
2. Create a container named `app-myapp`
3. Configure Traefik to route `myapp.example.com` to the container
4. Obtain an SSL certificate from Let's Encrypt
5. Start the container

Your app will be available at: `https://myapp.example.com`

### List Deployments

```bash
curl https://deploy.example.com/deployments \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

### Stop a Deployment

```bash
curl -X POST https://deploy.example.com/deployments/myapp/stop \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

### Start a Deployment

```bash
curl -X POST https://deploy.example.com/deployments/myapp/start \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

### Delete a Deployment

```bash
curl -X DELETE https://deploy.example.com/deployments/myapp \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

### View Logs

```bash
curl "https://deploy.example.com/deployments/myapp/logs?lines=100" \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

## 📦 Deploying Your Own Applications

### Node.js Application

**Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server.js"]
```

**Deploy:**
```bash
# Build and push to registry
docker build -t ghcr.io/yourusername/myapp:latest .
docker push ghcr.io/yourusername/myapp:latest

# Deploy via API
curl -X POST https://deploy.example.com/deploy \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "myapp",
    "image": "ghcr.io/yourusername/myapp:latest",
    "internalPort": 3000,
    "env": {
      "DATABASE_URL": "postgres://...",
      "NODE_ENV": "production"
    }
  }'
```

### React/Vue/Angular Static Site

**Dockerfile:**
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

**Deploy:**
```bash
curl -X POST https://deploy.example.com/deploy \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "mysite",
    "image": "ghcr.io/yourusername/mysite:latest",
    "internalPort": 80
  }'
```

## 🔒 Security Best Practices

1. **Firewall Configuration**
   - Only ports 80, 443, and 22 (if needed) should be open
   - Use Azure Bastion instead of exposing SSH publicly

2. **API Token Security**
   - Generate strong random tokens: `openssl rand -hex 32`
   - Never commit tokens to version control
   - Rotate tokens regularly

3. **Docker Socket Access**
   - The deployer API has access to Docker socket (required for deployment)
   - Only expose deployer API over HTTPS
   - Use authentication middleware for all endpoints

4. **SSL/TLS**
   - Let's Encrypt certificates auto-renew
   - All traffic routed through HTTPS
   - HTTP automatically redirects to HTTPS

5. **Container Isolation**
   - Each user app runs in its own container
   - Use Docker networks for isolation
   - Set resource limits if needed

## 🛠️ Maintenance

### Update Platform Services

```bash
cd /opt/zephyr
docker compose pull
docker compose up -d
```

### Update a User Application

```bash
curl -X POST https://deploy.example.com/deploy \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "myapp",
    "image": "ghcr.io/yourusername/myapp:v2",
    "internalPort": 3000,
    "replaceExisting": true
  }'
```

### Backup and Restore

```bash
# Backup Docker volumes
docker run --rm -v /opt/zephyr:/backup -v /var/lib/docker/volumes:/volumes alpine tar czf /backup/volumes-backup.tar.gz /volumes

# Backup configurations
tar czf zephyr-config-backup.tar.gz /opt/zephyr/docker-compose.yml /opt/zephyr/.env

# Restore (on new VM)
tar xzf volumes-backup.tar.gz -C /
cd /opt/zephyr && docker compose up -d
```

### Monitor Disk Space

```bash
# Check disk usage
df -h

# Clean up unused Docker resources
docker system prune -a --volumes -f

# Check container logs size
du -sh /var/lib/docker/containers/*
```

### Monitor Resource Usage

```bash
# Check Docker stats
docker stats

# Check overall system resources
htop
free -h
```

## 🐛 Troubleshooting

### Containers Won't Start

```bash
# Check logs
docker compose logs deployer
docker logs app-myapp

# Check Docker daemon
sudo systemctl status docker

# Restart Docker
sudo systemctl restart docker
```

### SSL Certificate Issues

```bash
# Check Traefik logs
docker compose logs traefik | grep acme

# Verify acme.json permissions
ls -la /opt/zephyr/letsencrypt/acme.json
# Should be: -rw------- (600)

# Clear certificates and retry
rm /opt/zephyr/letsencrypt/acme.json
touch /opt/zephyr/letsencrypt/acme.json
chmod 600 /opt/zephyr/letsencrypt/acme.json
docker compose restart traefik
```

### Deployment API Not Responding

```bash
# Check if deployer container is running
docker ps | grep deployer

# View deployer logs
docker compose logs deployer -f

# Restart deployer
docker compose restart deployer
```

### DNS Not Resolving

```bash
# Check DNS propagation
nslookup myapp.example.com
dig myapp.example.com

# Test from VM
curl -H "Host: myapp.example.com" http://localhost
```

## 📊 Monitoring Setup (Optional)

Add monitoring stack to `docker-compose.yml`:

```yaml
  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus-data:/prometheus
    networks:
      - zephyr-network
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=secure_password
    volumes:
      - grafana-data:/var/lib/grafana
    networks:
      - zephyr-network
    restart: unless-stopped
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.grafana.rule=Host(`monitoring.${BASE_DOMAIN}`)"
      - "traefik.http.routers.grafana.entrypoints=websecure"
      - "traefik.http.routers.grafana.tls.certresolver=le"
      - "traefik.http.services.grafana.loadbalancer.server.port=3000"

volumes:
  prometheus-data:
  grafana-data:
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Traefik Documentation](https://doc.traefik.io/traefik/)
- [Let's Encrypt](https://letsencrypt.org/)
- [Neon PostgreSQL](https://neon.tech/docs)

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Docker and Traefik logs
3. Verify DNS and firewall configuration
4. Ensure all environment variables are set correctly

## 📝 License

This setup is part of the Zephyr platform project.



