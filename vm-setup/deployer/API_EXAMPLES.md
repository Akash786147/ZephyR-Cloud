# Deployer API - Examples

## Authentication

### Register a User
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword"
  }'
```

Save the returned `token` for subsequent requests.

---

## Deploying Applications

### 1. Deploy from Docker Image

```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "nginx-demo",
    "image": "nginxdemos/hello",
    "internalPort": 80
  }'
```

### 2. Deploy from Git Repository (Auto-detect)

The system will auto-detect the project type and commands:

```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "my-node-app",
    "repoUrl": "https://github.com/heroku/node-js-sample.git",
    "branch": "main",
    "internalPort": 3000
  }'
```

### 3. Deploy with Custom Install & Start Commands

**Node.js Example:**
```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "my-app",
    "repoUrl": "https://github.com/username/my-app.git",
    "branch": "main",
    "internalPort": 3000,
    "installCommand": "npm install",
    "startCommand": "npm run dev",
    "env": {
      "NODE_ENV": "production",
      "DATABASE_URL": "postgres://..."
    }
  }'
```

**Python Example:**
```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "python-api",
    "repoUrl": "https://github.com/username/flask-app.git",
    "branch": "main",
    "internalPort": 5000,
    "installCommand": "pip install -r requirements.txt",
    "startCommand": "python app.py",
    "env": {
      "FLASK_ENV": "production"
    }
  }'
```

**Custom Build Example:**
```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "custom-app",
    "repoUrl": "https://github.com/username/app.git",
    "branch": "develop",
    "internalPort": 8080,
    "installCommand": "yarn install && yarn build",
    "startCommand": "yarn start:prod"
  }'
```

---

## Managing Deployments

### List All Deployments
```bash
curl http://localhost:4000/deployments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Deployment Details
```bash
curl http://localhost:4000/deployments/my-app \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Stop Deployment
```bash
curl -X POST http://localhost:4000/deployments/my-app/stop \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Start Deployment
```bash
curl -X POST http://localhost:4000/deployments/my-app/start \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Delete Deployment
```bash
curl -X DELETE http://localhost:4000/deployments/my-app \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### View Logs
```bash
curl "http://localhost:4000/deployments/my-app/logs?lines=100" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### View Deployment History
```bash
curl "http://localhost:4000/deployments/my-app/history?limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Redeploy / Update

To update an existing deployment with new code:

```bash
curl -X POST http://localhost:4000/deploy \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subdomain": "my-app",
    "repoUrl": "https://github.com/username/my-app.git",
    "branch": "main",
    "internalPort": 3000,
    "replaceExisting": true
  }'
```

---

## Common Project Types

### Express.js
```json
{
  "subdomain": "express-api",
  "repoUrl": "https://github.com/user/express-api.git",
  "internalPort": 3000,
  "installCommand": "npm install",
  "startCommand": "npm start"
}
```

### Next.js
```json
{
  "subdomain": "nextjs-app",
  "repoUrl": "https://github.com/user/nextjs-app.git",
  "internalPort": 3000,
  "installCommand": "npm install",
  "startCommand": "npm run build && npm start"
}
```

### Flask
```json
{
  "subdomain": "flask-api",
  "repoUrl": "https://github.com/user/flask-api.git",
  "internalPort": 5000,
  "installCommand": "pip install -r requirements.txt",
  "startCommand": "flask run --host=0.0.0.0"
}
```

### Django
```json
{
  "subdomain": "django-app",
  "repoUrl": "https://github.com/user/django-app.git",
  "internalPort": 8000,
  "installCommand": "pip install -r requirements.txt",
  "startCommand": "python manage.py runserver 0.0.0.0:8000"
}
```

### FastAPI
```json
{
  "subdomain": "fastapi",
  "repoUrl": "https://github.com/user/fastapi-app.git",
  "internalPort": 8000,
  "installCommand": "pip install -r requirements.txt",
  "startCommand": "uvicorn main:app --host 0.0.0.0 --port 8000"
}
```

---

## Response Format

### Successful Deployment
```json
{
  "success": true,
  "accessUrl": "http://localhost:32768",
  "containerName": "app-my-app",
  "subdomain": "my-app",
  "port": 32768,
  "deploymentId": 123,
  "message": "Deployment successful."
}
```

### List Response
```json
{
  "success": true,
  "deployments": [
    {
      "id": 1,
      "subdomain": "my-app",
      "containerName": "app-my-app",
      "image": "zephyr-builds/my-app:latest",
      "sourceType": "git",
      "repoUrl": "https://github.com/user/app.git",
      "branch": "main",
      "installCommand": "npm install",
      "startCommand": "npm start",
      "status": "active",
      "containerStatus": "running",
      "running": true,
      "port": 32768,
      "accessUrl": "http://localhost:32768",
      "env": {
        "NODE_ENV": "******"
      }
    }
  ],
  "count": 1
}
```

---

## Notes

- **Auto-detection**: If you don't provide `installCommand` and `startCommand`, the system will try to detect them based on your project structure.
- **Environment Variables**: Env vars are masked (`******`) in list responses for security.
- **Ports**: Containers get random host ports. Use the `accessUrl` from the response.
- **Logs**: Container logs are available via the `/deployments/:subdomain/logs` endpoint.
