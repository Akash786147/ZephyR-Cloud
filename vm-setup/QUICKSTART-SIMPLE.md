# Zephyr Platform - Simple Quick Start (No Domains)

This is the simplified version without Traefik, domains, or HTTPS. Just the API running on localhost.

## Prerequisites

- Ubuntu 22.04 VM
- Docker installed
- Neon PostgreSQL database

## Step 1: Initial Setup

```bash
cd ~/backend/vm-setup
chmod +x 01-initial-setup.sh
./01-initial-setup.sh
```

## Step 2: Prepare Deployment

```bash
# Create directory
sudo mkdir -p /opt/zephyr
sudo chown -R $USER:$USER /opt/zephyr
cd /opt/zephyr

# Copy files
cp ~/backend/vm-setup/docker-compose.simple.yml ./docker-compose.yml
cp -r ~/backend/vm-setup/deployer ./
cp ~/backend/vm-setup/env-simple.txt ./.env
```

## Step 3: Configure Environment

```bash
nano .env
```

Add your values:
```env
DATABASE_URL=postgres://user:pass@ep-xxx.neon.tech/db?sslmode=require
DEPLOYER_API_TOKEN=$(openssl rand -hex 32)
JWT_SECRET=$(openssl rand -hex 32)
PORT=4000
NODE_ENV=production
```

## Step 4: Start Platform

```bash
cd /opt/zephyr
docker compose up -d

# Check status
docker compose ps
docker compose logs -f deployer
```

## Step 5: Test API

### Register a User
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "yourpassword",
    "name": "Test User"
  }'
```

Save the returned `token`.

### Deploy a Container
```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "myapp",
    "image": "nginxdemos/hello",
    "internalPort": 80
  }'
```

Response will include the `accessUrl` like `http://localhost:32768`.

### List Deployments
```bash
curl http://localhost:4000/deployments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Access Your App
```bash
# Use the port from the deployment response
curl http://localhost:PORT_NUMBER
```

## That's it!

No domains, no DNS, no Traefik - just simple Docker containers with port mappings.

