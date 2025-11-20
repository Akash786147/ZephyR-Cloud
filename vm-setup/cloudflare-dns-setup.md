# Cloudflare DNS Setup Guide

This guide explains how to configure Cloudflare DNS for the Zephyr platform.

## Prerequisites

- Active Cloudflare account
- Domain added to Cloudflare
- Cloudflare nameservers configured at your registrar
- VM public IP address

## DNS Configuration Options

### Option 1: Wildcard DNS (Recommended)

A single wildcard record covers all subdomains automatically.

**Setup:**

1. Log in to Cloudflare Dashboard
2. Select your domain
3. Go to DNS → Records
4. Add the following records:

```
Type: A
Name: *
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied (Orange Cloud)
TTL: Auto
```

```
Type: A
Name: @
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied (Orange Cloud)
TTL: Auto
```

**Benefits:**
- Automatic routing for all subdomains
- No need to add records for each deployment
- Easier to manage

### Option 2: Individual Subdomain Records

Create a separate record for each subdomain.

**Setup:**

```
# Deployer API
Type: A
Name: deploy
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied

# Traefik Dashboard
Type: A
Name: traefik
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied

# User applications
Type: A
Name: app1
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied

Type: A
Name: app2
Content: YOUR_VM_PUBLIC_IP
Proxy: ✓ Proxied
```

## SSL/TLS Configuration

### Recommended Settings

1. Go to SSL/TLS → Overview
2. Set encryption mode: **Full (strict)**
   - This requires valid SSL certificates on your VM (provided by Let's Encrypt via Traefik)

### Alternative: Origin Certificates

If you want to use Cloudflare Origin Certificates:

1. Go to SSL/TLS → Origin Server
2. Click "Create Certificate"
3. Choose:
   - Private key type: RSA (2048)
   - Certificate validity: 15 years
   - Hostnames: `*.yourdomain.com, yourdomain.com`
4. Click "Create"
5. Copy the certificate and private key

**On your VM:**

```bash
# Create certificate files
sudo mkdir -p /opt/zephyr/certs
sudo nano /opt/zephyr/certs/cloudflare-origin.pem
# Paste certificate

sudo nano /opt/zephyr/certs/cloudflare-origin.key
# Paste private key

sudo chmod 600 /opt/zephyr/certs/cloudflare-origin.key
```

**Update docker-compose.yml** to use origin certificates instead of Let's Encrypt:

```yaml
traefik:
  command:
    - --providers.docker=true
    - --entrypoints.web.address=:80
    - --entrypoints.websecure.address=:443
    - --providers.file.directory=/certs
  volumes:
    - /var/run/docker.sock:/var/run/docker.sock:ro
    - /opt/zephyr/certs:/certs:ro
```

## Cloudflare Settings

### Security Settings

1. **SSL/TLS**
   - Mode: Full (strict)
   - Always Use HTTPS: On
   - Minimum TLS Version: TLS 1.2

2. **Security → WAF**
   - Enable Web Application Firewall
   - Managed Rules: On

3. **Security → Bots**
   - Bot Fight Mode: On (for free plan)
   - Or configure Bot Management (for paid plans)

### Performance Settings

1. **Speed → Optimization**
   - Auto Minify: Enable HTML, CSS, JS
   - Brotli: On

2. **Caching**
   - Caching Level: Standard
   - Browser Cache TTL: Respect Existing Headers

3. **Network**
   - HTTP/2: On
   - HTTP/3 (with QUIC): On
   - WebSockets: On

## Cloudflare API Integration (Optional)

For automatic DNS record creation via the deployer API:

### Get API Token

1. Go to Profile → API Tokens
2. Click "Create Token"
3. Use template: "Edit zone DNS"
4. Permissions:
   - Zone → DNS → Edit
   - Zone → Zone → Read
5. Zone Resources:
   - Include → Specific zone → yourdomain.com
6. Click "Continue to summary" → "Create Token"
7. Copy the token (you won't see it again!)

### Get Zone ID

1. Go to your domain overview
2. Scroll down to "API" section on the right
3. Copy the "Zone ID"

### Add to Environment

Edit `/opt/zephyr/.env`:

```bash
CLOUDFLARE_API_TOKEN=your-api-token-here
CLOUDFLARE_ZONE_ID=your-zone-id-here
```

### Update Deployer Code

Add Cloudflare DNS creation to `deployer/server.js`:

```javascript
// Add at the top
import fetch from 'node-fetch';

// Add this function
async function createCloudflareRecord(subdomain) {
  const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
  const CLOUDFLARE_ZONE_ID = process.env.CLOUDFLARE_ZONE_ID;
  
  if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ZONE_ID) {
    console.warn('Cloudflare credentials not configured, skipping DNS creation');
    return;
  }

  const name = `${subdomain}.${BASE_DOMAIN}`;
  
  // Check if record exists
  const listResponse = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/dns_records?name=${name}`,
    {
      headers: {
        'Authorization': `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  const listData = await listResponse.json();
  
  if (listData.result && listData.result.length > 0) {
    console.log(`DNS record for ${name} already exists`);
    return;
  }

  // Create DNS record
  const createResponse = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/dns_records`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'A',
        name: subdomain,
        content: process.env.VM_PUBLIC_IP, // Add this to .env
        ttl: 1, // Auto
        proxied: true
      })
    }
  );

  const createData = await createResponse.json();
  
  if (!createData.success) {
    throw new Error(`Failed to create DNS record: ${JSON.stringify(createData.errors)}`);
  }
  
  console.log(`Created DNS record for ${name}`);
}

// Call this in the /deploy endpoint before creating container:
await createCloudflareRecord(name);
```

## Testing DNS Configuration

### From your local machine:

```bash
# Check DNS resolution
dig app1.yourdomain.com
nslookup app1.yourdomain.com

# Test with curl
curl -I https://app1.yourdomain.com

# Check DNS propagation globally
# Visit: https://www.whatsmydns.net/
```

### From the VM:

```bash
# Test internal routing
curl -H "Host: app1.yourdomain.com" http://localhost

# Check Traefik routing
docker compose logs traefik | grep app1
```

## Troubleshooting

### DNS Not Resolving

1. **Check Cloudflare nameservers:**
   ```bash
   dig NS yourdomain.com
   ```
   Should return Cloudflare nameservers.

2. **Verify records exist:**
   - Log in to Cloudflare
   - Check DNS → Records
   - Ensure wildcard or specific records exist

3. **Wait for propagation:**
   - New records: 1-5 minutes
   - TTL changes: up to TTL duration

### SSL Certificate Errors

1. **If using Cloudflare Proxy (Orange Cloud):**
   - SSL mode MUST be "Full (strict)"
   - Let's Encrypt on VM will handle origin certificates
   - Cloudflare handles client-facing certificates

2. **If NOT using Cloudflare Proxy (Grey Cloud):**
   - Let's Encrypt handles all certificates
   - HTTP challenge must reach your VM directly

3. **Mixed Content Errors:**
   - Ensure "Always Use HTTPS" is enabled in Cloudflare
   - Check that your app uses relative URLs or HTTPS

### 502 Bad Gateway

1. **Check container is running:**
   ```bash
   docker ps | grep app-yourapp
   ```

2. **Check Traefik can reach container:**
   ```bash
   docker compose exec traefik wget -qO- http://app-yourapp
   ```

3. **Check Traefik logs:**
   ```bash
   docker compose logs traefik | tail -50
   ```

## Best Practices

1. **Use Wildcard DNS** for flexibility
2. **Enable Cloudflare Proxy** for DDoS protection
3. **Use Full (strict) SSL mode** for security
4. **Enable WAF** to protect against attacks
5. **Monitor Cloudflare Analytics** for traffic patterns
6. **Set up Page Rules** for custom caching if needed
7. **Use Cloudflare API** for automatic DNS management

## Additional Resources

- [Cloudflare DNS Documentation](https://developers.cloudflare.com/dns/)
- [Cloudflare API Documentation](https://developers.cloudflare.com/api/)
- [SSL/TLS Best Practices](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/)

---

Once DNS is configured, proceed with the platform deployment as described in SETUP_GUIDE.md.



