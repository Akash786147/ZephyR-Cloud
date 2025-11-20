#!/bin/bash
# VM Initial Setup Script - Run this after VM is created and updated
# For Ubuntu 22.04 with 8GB RAM

set -e

echo "=== Step 1: Installing Docker and Docker Compose ==="
sudo apt install -y docker.io docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER

echo "=== Step 2: Configuring Firewall (UFW) ==="
sudo ufw allow OpenSSH
sudo ufw allow 80
sudo ufw allow 443
echo "y" | sudo ufw enable
sudo ufw status

echo "=== Step 3: Creating Swap (1GB with low swappiness) ==="
if [ -f /swapfile ]; then
  echo "Swap file already exists, skipping creation"
else
  sudo fallocate -l 1G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-swappiness.conf
sudo sysctl -p /etc/sysctl.d/99-swappiness.conf

echo "=== Step 4: Configuring Docker Log Rotation ==="
sudo mkdir -p /etc/docker
cat | sudo tee /etc/docker/daemon.json <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
EOF
sudo systemctl restart docker

echo "=== Step 5: Preparing Application Directory ==="
sudo mkdir -p /opt/zephyr/letsencrypt
sudo touch /opt/zephyr/letsencrypt/acme.json
sudo chmod 600 /opt/zephyr/letsencrypt/acme.json
sudo chown -R $USER:$USER /opt/zephyr

echo "=== Initial Setup Complete! ==="
echo "Next steps:"
echo "1. Re-login or run: newgrp docker"
echo "2. Verify: docker --version && docker compose version"
echo "3. Copy deployment files to /opt/zephyr/"
echo "4. Edit .env file with your configuration"
echo "5. Run: docker compose up -d"


