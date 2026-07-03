#!/bin/bash

# Nova Barter System - Deployment Script
# Target: SFTP server p43-preview.zettahost.bg:221
# User: 3688359
# Path: /nova.eesu.eu

set -e

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

SFTP_HOST="p43-preview.zettahost.bg"
SFTP_PORT="221"
SFTP_USER="3688359"
SFTP_REMOTE_PATH="/nova.eesu.eu"
LOCAL_PROJECT_DIR="/home/hogan/nova"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Nova Barter System - Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if SSH key exists
if [ ! -f ~/.ssh/id_ed25519 ]; then
    echo -e "${YELLOW}SSH key not found at ~/.ssh/id_ed25519${NC}"
    echo -e "${YELLOW}Please ensure SSH key is configured for SFTP access${NC}"
    exit 1
fi

# 1. Prepare deployment package
echo -e "${YELLOW}[1/6] Preparing deployment package...${NC}"

cd "$LOCAL_PROJECT_DIR"

# Create deployment directory
DEPLOY_DIR="/tmp/nova_deploy_$(date +%s)"
mkdir -p "$DEPLOY_DIR"

echo "Creating deployment package at: $DEPLOY_DIR"

# Copy backend files
mkdir -p "$DEPLOY_DIR/app"
cp -r src/ "$DEPLOY_DIR/app/"
cp -r config/ "$DEPLOY_DIR/app/"
cp composer.json "$DEPLOY_DIR/app/"
cp .gitignore "$DEPLOY_DIR/app/"
mkdir -p "$DEPLOY_DIR/app/public"
mkdir -p "$DEPLOY_DIR/app/var"

# Copy frontend files (compiled)
mkdir -p "$DEPLOY_DIR/public/frontend"
if [ -d "frontend/dist" ]; then
    cp -r frontend/dist/* "$DEPLOY_DIR/public/frontend/"
else
    echo -e "${YELLOW}⚠ Frontend not compiled. Deploying source.${NC}"
    mkdir -p "$DEPLOY_DIR/frontend"
    cp -r frontend/src "$DEPLOY_DIR/frontend/"
    cp frontend/package.json "$DEPLOY_DIR/frontend/"
fi

# Copy database schema
cp schema.sql "$DEPLOY_DIR/"

# Copy configuration files
cp .env "$DEPLOY_DIR/"
cp nginx.conf "$DEPLOY_DIR/"
cp Dockerfile "$DEPLOY_DIR/"
cp docker-compose.yml "$DEPLOY_DIR/"
cp README.md "$DEPLOY_DIR/"

echo -e "${GREEN}✓ Deployment package prepared${NC}"

# 2. Create .htaccess for PHP routing
echo -e "${YELLOW}[2/6] Creating web server configuration...${NC}"

cat > "$DEPLOY_DIR/public/.htaccess" << 'EOF'
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    # Send requests to non-existent files/directories to index.php
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php?url=$1 [QSA,L]
</IfModule>
EOF

echo -e "${GREEN}✓ Web server configuration created${NC}"

# 3. Create deployment info file
echo -e "${YELLOW}[3/6] Creating deployment metadata...${NC}"

cat > "$DEPLOY_DIR/DEPLOYMENT_INFO.txt" << EOF
Nova Barter System - Deployment Information
============================================

Deployment Date: $(date)
Deploy Host: $SFTP_HOST
Deploy Path: $SFTP_REMOTE_PATH
Deploy User: $SFTP_USER

Files Included:
- Backend: Symfony 8 PHP application
- Frontend: React.js application (source/compiled)
- Database: schema.sql for MySQL 8.0
- Configuration: Environment files and server configs

Important Setup Steps:
1. Connect to hosting server
2. Extract files to $SFTP_REMOTE_PATH
3. Update .env with production database credentials
4. Run: composer install --no-dev
5. Upload schema.sql and initialize database
6. Configure Nginx/Apache for API routing
7. Set up SSL certificate (Let's Encrypt recommended)

Database Connection:
Host: pdb1043.zettahost.bg
Database: nova_barter
Table Count: 13
Key Tables: users, cooperatives, accounts, transactions, ledger_entries

API Endpoints:
Base: https://nova.eesu.eu/api/
Authentication: POST /auth/face-login
Verify Token: GET /auth/verify-token

Frontend:
Location: /public/frontend or via npm build
Build Command: cd frontend && npm install && npm run build

Documentation:
- README.md: Full setup and API documentation
- schema.sql: Database schema with annotations
- docker-compose.yml: Local development reference

Support:
For issues, check logs and verify database connectivity.
Ensure JWT_SECRET and APP_SECRET are set in production.

EOF

cat "$DEPLOY_DIR/DEPLOYMENT_INFO.txt"

echo -e "${GREEN}✓ Deployment metadata created${NC}"

# 4. Create SFTP batch file
echo -e "${YELLOW}[4/6] Creating SFTP transfer script...${NC}"

cat > /tmp/sftp_commands.txt << EOF
cd /
mkdir -p nova.eesu.eu
cd nova.eesu.eu

# Upload directory structure
put -r "$DEPLOY_DIR"/* ./

# Verify upload
ls -lah

bye
EOF

echo -e "${GREEN}✓ SFTP transfer script created${NC}"

# 5. Connect and upload via SFTP
echo -e "${YELLOW}[5/6] Connecting to SFTP server and uploading files...${NC}"
echo -e "${YELLOW}Target: sftp://$SFTP_USER@$SFTP_HOST:$SFTP_PORT$SFTP_REMOTE_PATH${NC}"
echo ""

# Check SFTP connectivity first
echo -e "${YELLOW}Testing SFTP connectivity...${NC}"
if timeout 5 sftp -P "$SFTP_PORT" "$SFTP_USER@$SFTP_HOST" << 'EOFTEST' 2>/dev/null; then
ls
bye
EOFTEST
    echo -e "${GREEN}✓ SFTP connection successful${NC}"
else
    echo -e "${RED}✗ SFTP connection failed${NC}"
    echo -e "${RED}Please verify:${NC}"
    echo "  - SFTP credentials: $SFTP_USER@$SFTP_HOST:$SFTP_PORT"
    echo "  - SSH key is authorized on the server"
    echo "  - Network connectivity"
    exit 1
fi

# Upload files
echo -e "${YELLOW}Uploading files to server...${NC}"

# Use batch transfer
sftp -P "$SFTP_PORT" "$SFTP_USER@$SFTP_HOST" << EOFSFTP 2>&1 | tail -20
cd .
put -r "$DEPLOY_DIR"/* /nova.eesu.eu/
cd /nova.eesu.eu
ls -lah
bye
EOFSFTP

echo -e "${GREEN}✓ Files uploaded to server${NC}"

# 6. Print post-deployment instructions
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✓ Deployment Script Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}POST-DEPLOYMENT CHECKLIST:${NC}"
echo ""
echo "1. SSH into the server:"
echo "   ssh -p 221 $SFTP_USER@$SFTP_HOST"
echo ""
echo "2. Navigate to deployment directory:"
echo "   cd /nova.eesu.eu"
echo ""
echo "3. Update environment configuration:"
echo "   cp .env .env.production"
echo "   nano .env.production"
echo "   # Update DATABASE_URL, JWT_SECRET, APP_SECRET"
echo ""
echo "4. Install PHP dependencies:"
echo "   composer install --no-dev --optimize-autoloader"
echo ""
echo "5. Upload database schema:"
echo "   # Run schema.sql against pdb1043.zettahost.bg:3306"
echo ""
echo "6. Configure Nginx (if using):"
echo "   sudo cp nginx.conf /etc/nginx/sites-available/nova.eesu.eu"
echo "   sudo ln -s /etc/nginx/sites-available/nova.eesu.eu /etc/nginx/sites-enabled/"
echo "   sudo nginx -t && sudo systemctl reload nginx"
echo ""
echo "7. Set up SSL certificate:"
echo "   sudo certbot certonly --standalone -d nova.eesu.eu"
echo ""
echo "8. Build React frontend:"
echo "   cd frontend && npm install && npm run build"
echo "   # Copy dist/ to /var/www/nova.eesu.eu/public/"
echo ""
echo "9. Verify API is working:"
echo "   curl https://nova.eesu.eu/api/auth/verify-token"
echo ""
echo -e "${YELLOW}IMPORTANT SECURITY NOTES:${NC}"
echo "- Change .env secrets in production"
echo "- Enable SSL/HTTPS only"
echo "- Use strong database passwords"
echo "- Restrict API access if needed"
echo "- Keep backups of database"
echo "- Monitor logs for errors"
echo ""
echo -e "${GREEN}Deployment package available at: $DEPLOY_DIR${NC}"
echo ""

# Cleanup option
read -p "Delete local deployment package? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rm -rf "$DEPLOY_DIR"
    echo -e "${GREEN}✓ Cleaned up local deployment package${NC}"
fi

echo ""
echo -e "${GREEN}Deployment Ready!${NC}"
