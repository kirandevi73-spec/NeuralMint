#!/bin/bash
# EC2 Deployment Script for NeuralMint AI Marketplace
# Target: AWS EC2 t3.medium, Ubuntu 22.04

set -e

echo "═══════════════════════════════════════════════"
echo "  NeuralMint AI Marketplace — EC2 Deployment"
echo "═══════════════════════════════════════════════"

# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Nginx
sudo apt-get install -y nginx

# Configure Nginx reverse proxy
sudo tee /etc/nginx/sites-available/ai-marketplace > /dev/null <<EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }

    location /ai/ {
        rewrite ^/ai/(.*) /\$1 break;
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/ai-marketplace /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

# Pull and start containers
cd /home/ubuntu/ai-marketplace
docker-compose pull
docker-compose up -d

echo "═══════════════════════════════════════════════"
echo "  Deployment Complete!"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:5000"
echo "  AI Engine: http://localhost:8000"
echo "═══════════════════════════════════════════════"
