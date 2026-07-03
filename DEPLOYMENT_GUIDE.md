# Nova Barter System - SFTP Deployment Guide

## Server Details
- **Host:** p43-preview.zettahost.bg
- **Port:** 221
- **User:** 3688359
- **Target Path:** /nova.eesu.eu
- **Domain:** nova.eesu.eu

## Pre-Deployment Checklist

### Local Machine (Already Completed ✓)
- [x] Complete Symfony application ready
- [x] Database schema (schema.sql)
- [x] Environment configuration templates
- [x] React frontend (source + build config)
- [x] Deployment script created
- [x] Docker configuration for reference

### Server Requirements
- [ ] SSH key authorized on server
- [ ] Directory `/nova.eesu.eu` exists
- [ ] PHP 8.2 installed
- [ ] Composer installed globally
- [ ] MySQL 8.0 client installed
- [ ] Nginx or Apache configured

## Step-by-Step Deployment

### 1. Test SFTP Connection

```bash
sftp -P 221 3688359@p43-preview.zettahost.bg
# Should connect successfully
# Type: quit
```

### 2. Run Deployment Script (One Command)

```bash
cd /home/hogan/nova
./deploy.sh
```

This script will:
1. Prepare deployment package
2. Create web server configuration
3. Test SFTP connectivity
4. Upload all files to server
5. Display post-deployment instructions

### 3. Manual Deployment (Alternative)

If the script needs manual execution:

```bash
# Package files
cd /home/hogan/nova
tar -czf nova_deploy.tar.gz src/ config/ schema.sql .env.production nginx.conf Dockerfile docker-compose.yml frontend/ composer.json README.md

# Upload to server
scp -P 221 nova_deploy.tar.gz 3688359@p43-preview.zettahost.bg:/nova.eesu.eu/

# On server:
cd /nova.eesu.eu
tar -xzf nova_deploy.tar.gz
rm nova_deploy.tar.gz
```

### 4. Post-Deployment Configuration (On Server)

```bash
# Connect to server
ssh -p 221 3688359@p43-preview.zettahost.bg

# Navigate to project
cd /nova.eesu.eu

# Copy production environment
cp .env.production .env

# Edit configuration with actual credentials
nano .env
# Update: DATABASE_URL, JWT_SECRET, APP_SECRET

# Install PHP dependencies
composer install --no-dev --optimize-autoloader

# Set permissions (if needed)
chmod -R 755 var/
chmod -R 755 public/

# Create log directory
mkdir -p var/log
chmod -R 755 var/log
```

### 5. Database Setup

```bash
# On server, upload schema to MySQL
mysql -h pdb1043.zettahost.bg -u [USERNAME] -p [PASSWORD] nova_barter < schema.sql

# Verify tables created
mysql -h pdb1043.zettahost.bg -u [USERNAME] -p [PASSWORD] nova_barter -e "SHOW TABLES;"
```

Should show 13 tables:
- accounts
- cooperatives
- credit_lines
- interest_accruals
- ledger_entries
- medical_requests
- offers
- payment_intents
- transactions
- users

### 6. Web Server Configuration

#### For Nginx:

```bash
# On server
sudo nano /etc/nginx/sites-available/nova.eesu.eu

# Paste configuration from nginx.conf in project
# Update paths to match server deployment

sudo ln -s /etc/nginx/sites-available/nova.eesu.eu /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### For Apache:

```bash
# Copy .htaccess to public directory
cp public/.htaccess /var/www/nova.eesu.eu/

# Enable mod_rewrite
sudo a2enmod rewrite
sudo systemctl reload apache2
```

### 7. SSL Certificate Setup

```bash
# Install Let's Encrypt (if not already installed)
sudo apt-get install certbot

# For Nginx
sudo certbot certonly --nginx -d nova.eesu.eu -d www.nova.eesu.eu

# For Apache
sudo certbot certonly --apache -d nova.eesu.eu -d www.nova.eesu.eu

# Verify certificate
certbot certificates
```

### 8. React Frontend Build

If deploying source instead of compiled frontend:

```bash
cd /nova.eesu.eu/frontend

# Install dependencies
npm install

# Build for production
npm run build

# Copy build output to public folder
cp -r dist/* ../public/frontend/
```

### 9. Test Deployment

```bash
# Test API connectivity
curl https://nova.eesu.eu/api/auth/verify-token -H "Authorization: Bearer invalid_token"
# Should return 401 Unauthorized (expected - no token)

# Check server health
curl https://nova.eesu.eu/api/auth/verify-token
# Should return error (expected without authentication)

# Verify database connection
# (Add a health check endpoint in the app if needed)
```

## Environment Variables Required

Update `.env` on server with:

```bash
APP_SECRET=<random-32-char-string>
JWT_SECRET=<random-32-char-string>
DATABASE_URL=mysql://user:pass@pdb1043.zettahost.bg:3306/nova_barter
APP_ENV=prod
APP_DEBUG=false
```

To generate random secrets:

```bash
openssl rand -hex 32
```

## Directory Structure After Deployment

```
/nova.eesu.eu/
├── src/                    # Symfony source code
├── config/                 # Configuration files
├── public/                 # Web root
│   ├── index.php          # Entry point
│   ├── .htaccess          # Apache routing
│   └── frontend/          # React frontend (compiled)
├── var/
│   ├── log/               # Application logs
│   └── cache/             # Cache files
├── frontend/              # React source (optional)
├── vendor/                # Composer dependencies
├── composer.json          # PHP dependencies
├── .env                   # Production environment
├── schema.sql             # Database schema
└── README.md              # Documentation
```

## Verification Checklist

After deployment, verify:

- [ ] API responds on https://nova.eesu.eu/api/
- [ ] HTTPS certificate is valid
- [ ] Database connection works
- [ ] Face login endpoint is accessible
- [ ] Frontend loads correctly
- [ ] Logs show no critical errors
- [ ] Database tables were created
- [ ] Nginx/Apache serving files correctly

## Troubleshooting

### SFTP Connection Issues
```bash
# Verify connectivity
ssh -p 221 3688359@p43-preview.zettahost.bg -v

# Check SSH keys
ls -la ~/.ssh/
```

### PHP/Composer Issues
```bash
# On server:
php -v          # Check PHP version (should be 8.2+)
composer -v     # Check Composer installation
php -m          # List enabled extensions
```

### Database Connection Issues
```bash
# Test MySQL connection
mysql -h pdb1043.zettahost.bg -u [USERNAME] -p [PASSWORD]

# Verify database exists
mysql -h pdb1043.zettahost.bg -u [USERNAME] -p [PASSWORD] -e "SHOW DATABASES;"
```

### API 500 Errors
```bash
# On server:
tail -f var/log/prod.log
tail -f var/log/error.log
```

## Rollback Procedure

If deployment has issues:

```bash
# On server:
cd /nova.eesu.eu

# Restore from backup (if available)
# Or remove problematic files:
rm -rf var/cache/*
rm -rf vendor/

# Redeploy:
composer install --no-dev
```

## Monitoring

### Check Application Health
```bash
# On server:
php bin/console about
php bin/console cache:clear --env=prod
php bin/console doctrine:query:sql "SELECT COUNT(*) FROM users;"
```

### Monitor Logs
```bash
# Real-time logs
tail -f var/log/prod.log

# Search for errors
grep ERROR var/log/prod.log
```

## Support Resources

- **README.md** - Full documentation and API reference
- **schema.sql** - Database schema details
- **QUICK_REFERENCE.md** - Quick lookup guide
- **Symfony Docs** - https://symfony.com/doc/current/

## Next Steps After Deployment

1. Create first admin user via database
2. Configure LLM API key for medical triage
3. Test face login with actual biometric data
4. Create test cooperatives
5. Set up monitoring and alerts
6. Configure automated backups

---

**Deployment Ready!** Execute the deploy.sh script to begin.
