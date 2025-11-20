# Zephyr Platform - Quick Start (5 Minutes)

This is the fastest path to get your platform running. Detailed explanations are in [SETUP_GUIDE.md](./SETUP_GUIDE.md).

## Step 1: SSH to Your VM

```bash
ssh user@YOUR_VM_IP
```

## Step 2: Run Initial Setup

```bash
# Update system
sudo apt update && sudo apt -y upgrade

# Download setup script or copy files
# Assuming files are in ~/vm-setup
cd ~/vm-setup
chmod +x 01-initial-setup.sh
./01-initial-setup.sh

# Re-login for Docker group
exit
# SSH back in
```

## Step 3: Configure DNS

Add to your DNS provider (Cloudflare recommended):

```
Type: A
Name: *.yourdomain.com
Value: YOUR_VM_PUBLIC_IP
```

Wait 1-2 minutes for DNS propagation.

## Step 4: Deploy Platform

```bash
# Setup deployment directory
sudo mkdir -p /opt/zephyr
sudo chown -R $USER:$USER /opt/zephyr
cd /opt/zephyr

# Copy files
cp ~/vm-setup/docker-compose.yml ./
cp -r ~/vm-setup/deployer ./

# Create environment file
cat > .env <<EOF
ACME_EMAIL=your-email@example.com
DATABASE_URL=postgres://user:pass@ep-xxx.neon.tech/db?sslmode=require
BASE_DOMAIN=yourdomain.com
CERT_RESOLVER=le
DEPLOYER_API_TOKEN=$(openssl rand -hex 32)
EOF

# Start platform
docker compose up -d

# Check status
docker compose ps
```

## Step 5: Test Your First Deployment

```bash
# Save your API token
export API_TOKEN=$(grep DEPLOYER_API_TOKEN /opt/zephyr/.env | cut -d= -f2)
export DOMAIN=$(grep BASE_DOMAIN /opt/zephyr/.env | cut -d= -f2)

# Deploy a test app
curl -X POST "https://deploy.$DOMAIN/deploy" \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "hello",
    "image": "nginxdemos/hello",
    "internalPort": 80
  }'

# Wait 30 seconds for SSL certificate
sleep 30

# Test it
curl https://hello.$DOMAIN
```

## Next Steps

- ✅ Your platform is running!
- 📖 Read [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed usage
- 🐳 Check [examples/](./examples/) for Dockerfile templates
- 🌐 Read [cloudflare-dns-setup.md](./cloudflare-dns-setup.md) for DNS details
- 📊 Monitor with `docker compose logs -f`

## Quick Reference

### View all deployments
```bash
curl "https://deploy.$DOMAIN/deployments" \
  -H "Authorization: Bearer $API_TOKEN"
```

### Stop a deployment
```bash
curl -X POST "https://deploy.$DOMAIN/deployments/hello/stop" \
  -H "Authorization: Bearer $API_TOKEN"
```

### Delete a deployment
```bash
curl -X DELETE "https://deploy.$DOMAIN/deployments/hello" \
  -H "Authorization: Bearer $API_TOKEN"
```

### View logs
```bash
curl "https://deploy.$DOMAIN/deployments/hello/logs?lines=50" \
  -H "Authorization: Bearer $API_TOKEN"
```

## Troubleshooting

### Can't access the site?
```bash
# Check DNS
nslookup hello.$DOMAIN

# Check container
docker ps | grep app-hello

# Check Traefik logs
docker compose logs traefik
```

### SSL certificate not working?
```bash
# Wait 2-3 minutes after first deployment
# Check acme.json
ls -la /opt/zephyr/letsencrypt/acme.json

# Should be: -rw------- (600)
# View Traefik certificate logs
docker compose logs traefik | grep -i acme
```

## Need Help?

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for comprehensive documentation.



