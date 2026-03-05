# Felicity Treasure Hunt - Server Deployment Guide (PM2)

This guide covers deploying the Felicity Treasure Hunt application to a production server using PM2 process manager.

## 🎯 Deployment Target

- **Domain:** https://tickets-felicity.iiit.ac.in/
- **Frontend Port:** 3002
- **Backend Port:** 8082
- **Process Manager:** PM2

## 📋 Server Prerequisites

Ensure your server has the following installed:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)
- **MySQL Server** (v8.0 or higher)
- **PM2** (v5.3.0 or higher)
- **Nginx** (for reverse proxy)
- **SSL Certificate** (for HTTPS)

### Install Prerequisites

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js (using NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version
npm --version

# Install PM2 globally
sudo npm install -g pm2

# Install MySQL
sudo apt install -y mysql-server

# Install Nginx
sudo apt install -y nginx
```

## 🗄️ Database Setup on Server

### Step 1: Secure MySQL Installation

```bash
sudo mysql_secure_installation
```

Follow the prompts to set a root password and secure your MySQL installation.

### Step 2: Create Database

```bash
# Login to MySQL
sudo mysql -u root -p
```

### Step 3: Load Database Schema

```sql
-- Create database and user
CREATE DATABASE IF NOT EXISTS ticketing;
CREATE USER IF NOT EXISTS 'treasurehunt'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON ticketing.* TO 'treasurehunt'@'localhost';
FLUSH PRIVILEGES;

-- Use the database
USE ticketing;

-- Load the schema (you'll need to paste the contents of creator.sql or use source command)
source /path/to/your/project/backend/database/creator.sql;

-- Verify tables
SHOW TABLES;

-- Exit
exit;
```

## 📂 Project Deployment

### Step 1: Clone/Upload Project to Server

```bash
# If using git
cd /home/nodes/
git clone <your-repo-url> infinium-treasurehunt1
cd infinium-treasurehunt1

# Or upload via SCP/SFTP to:
# /home/nodes/infinium-treasurehunt1/
```

### Step 2: Update PM2 Configuration

Edit `ecosystem.config.js` in the project root and update the `cwd` paths:

```javascript
module.exports = {
  apps: [
    {
      name: 'buzz-backend',
      script: './backend/index.js',
      cwd: '/home/nodes/infinium-treasurehunt1/',  // Update this path
      // ... rest of config
    },
    {
      name: 'buzz-frontend',
      script: 'npm',
      args: 'start',
      cwd: '/home/nodes/infinium-treasurehunt1/frontend',  // Update this path
      // ... rest of config
    }
  ]
};
```

## ⚙️ Environment Configuration

### Backend Environment Setup

Create `.env` file in the `backend/` directory:

```bash
cd /home/nodes/infinium-treasurehunt1/backend
nano .env
```

Add the following production configuration:

```bash
# Backend Environment Variables - PRODUCTION

# Node Environment
NODE_ENV=production

# Frontend URL (your production domain)
FRONTEND=https://tickets-felicity.iiit.ac.in

# Backend URL (your production domain)
BACKEND=https://tickets-felicity.iiit.ac.in

# MySQL Database Password
MYSQL_PASSWORD=your_secure_production_password

# Google OAuth Client ID (if using Google login)
GOOGLE_CLIENT_ID=your_production_google_client_id

# Additional production settings
DB_HOST=localhost
DB_USER=treasurehunt
DB_NAME=ticketing
```

**Security Note:** Keep this file secure with proper permissions:
```bash
chmod 600 .env
```

### Frontend Environment Setup

Create `.env` file in the `frontend/` directory:

```bash
cd /home/nodes/infinium-treasurehunt1/frontend
nano .env
```

Add the following production configuration:

```bash
# Frontend Environment Variables - PRODUCTION

# Node Environment
NODE_ENV=production

# Backend API URL (your production domain)
NEXT_PUBLIC_BACKEND_URL=https://tickets-felicity.iiit.ac.in
```

**Security Note:**
```bash
chmod 600 .env
```

## 📦 Install Dependencies and Build

### Install Backend Dependencies

```bash
cd /home/nodes/infinium-treasurehunt1/backend
npm install --production
```

### Build and Prepare Frontend

```bash
cd /home/nodes/infinium-treasurehunt1/frontend
npm install
npm run build
```

The build process creates an optimized production build in the `.next` directory.

## 🚀 PM2 Deployment

### Start Applications with PM2

From the project root directory:

```bash
cd /home/nodes/infinium-treasurehunt1

# Start both frontend and backend with production environment
pm2 start ecosystem.config.js --env production

# Save PM2 configuration for auto-restart on reboot
pm2 save

# Setup PM2 to start on system boot
pm2 startup systemd
# Follow the command output instructions
```

### PM2 Management Commands

```bash
# Check status of all applications
pm2 status

# View logs (all applications)
pm2 logs

# View logs for specific app
pm2 logs buzz-backend
pm2 logs buzz-frontend

# Monitor resource usage
pm2 monit

# Restart applications
pm2 restart buzz-backend
pm2 restart buzz-frontend
# Or restart all
pm2 restart all

# Reload with zero downtime
pm2 reload all

# Stop applications
pm2 stop buzz-backend
pm2 stop buzz-frontend

# Delete from PM2
pm2 delete buzz-backend
pm2 delete buzz-frontend
```

### View Application Info

```bash
# Detailed info about an app
pm2 info buzz-backend
pm2 info buzz-frontend

# Show process list with details
pm2 list
```

## 🔒 Nginx Configuration

Configure Nginx as a reverse proxy for your application.

### Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/treasurehunt
```

Add the following configuration:

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name tickets-felicity.iiit.ac.in;
    return 301 https://$server_name$request_uri;
}

# HTTPS Server
server {
    listen 443 ssl http2;
    server_name tickets-felicity.iiit.ac.in;

    # SSL Configuration
    ssl_certificate /etc/ssl/certs/your-certificate.crt;
    ssl_certificate_key /etc/ssl/private/your-private-key.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API (Express)
    location /api/ {
        proxy_pass http://localhost:8082/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Increase buffer sizes for large requests
    client_max_body_size 10M;
    proxy_buffer_size 128k;
    proxy_buffers 4 256k;
    proxy_busy_buffers_size 256k;
}
```

### Enable Nginx Configuration

```bash
# Create symbolic link to enable site
sudo ln -s /etc/nginx/sites-available/treasurehunt /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 🔐 SSL Certificate Setup

### Using Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain and install certificate
sudo certbot --nginx -d tickets-felicity.iiit.ac.in

# Certbot will automatically:
# 1. Obtain the certificate
# 2. Update Nginx configuration
# 3. Set up auto-renewal

# Test auto-renewal
sudo certbot renew --dry-run
```

## 🔄 Deployment Updates

When you need to update the application:

```bash
cd /home/nodes/infinium-treasurehunt1

# Pull latest code (if using git)
git pull origin main

# Update backend
cd backend
npm install --production
pm2 restart buzz-backend

# Update frontend
cd ../frontend
npm install
npm run build
pm2 restart buzz-frontend

# Or reload all with zero downtime
pm2 reload all
```

## 📊 Monitoring and Logs

### PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# Check logs
pm2 logs --lines 100

# Log files are also stored in:
# backend/logs/error.log
# backend/logs/combined.log
# frontend/logs/error.log
# frontend/logs/combined.log
```

### System Monitoring

```bash
# Check system resources
htop
free -h
df -h

# Check if ports are listening
sudo netstat -tulpn | grep :3002
sudo netstat -tulpn | grep :8082
```

## 🛡️ Security Best Practices

1. **Firewall Configuration:**
```bash
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

2. **Keep .env Files Secure:**
```bash
chmod 600 backend/.env
chmod 600 frontend/.env
```

3. **Regular Updates:**
```bash
# Update system packages regularly
sudo apt update && sudo apt upgrade -y

# Update Node.js packages
npm update
```

4. **Database Security:**
- Use strong passwords
- Restrict database access to localhost only
- Regular backups

5. **Environment Variables:**
- Never commit `.env` files to git
- Use different credentials for production vs development
- Rotate secrets regularly

## 🔧 Troubleshooting

### Application Not Starting

```bash
# Check PM2 logs
pm2 logs

# Check individual app logs
pm2 logs buzz-backend --lines 50
pm2 logs buzz-frontend --lines 50

# Check if ports are in use
sudo lsof -i :3002
sudo lsof -i :8082
```

### Database Connection Issues

```bash
# Check MySQL status
sudo systemctl status mysql

# Test connection
mysql -u treasurehunt -p ticketing

# Check MySQL error logs
sudo tail -f /var/log/mysql/error.log
```

### Nginx Issues

```bash
# Check Nginx status
sudo systemctl status nginx

# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/error.log
```

### High Memory Usage

```bash
# Check PM2 apps memory
pm2 list

# Restart specific app if needed
pm2 restart buzz-backend

# Or reload with zero downtime
pm2 reload all
```

## 📱 Health Checks

Test your deployment:

```bash
# Test backend API
curl http://localhost:8082/api/health

# Test frontend
curl http://localhost:3002

# Test from outside (replace with your domain)
curl https://tickets-felicity.iiit.ac.in
```

## 📋 Deployment Checklist

- [ ] Server prerequisites installed (Node.js, MySQL, PM2, Nginx)
- [ ] Database created and schema loaded
- [ ] Production `.env` files created and secured
- [ ] Dependencies installed
- [ ] Frontend built successfully
- [ ] PM2 ecosystem.config.js paths updated
- [ ] PM2 applications started with `--env production`
- [ ] PM2 saved and startup configured
- [ ] Nginx configured with SSL
- [ ] Firewall configured
- [ ] DNS pointing to server
- [ ] Application accessible via domain
- [ ] Logs are being generated correctly

## 🆘 Support and Maintenance

Regular maintenance tasks:

```bash
# Weekly: Check application status
pm2 status
pm2 logs --lines 20

# Monthly: Update dependencies
cd /home/nodes/infinium-treasurehunt1
git pull
cd backend && npm update
cd ../frontend && npm update && npm run build
pm2 reload all

# Backup database regularly
mysqldump -u treasurehunt -p ticketing > backup_$(date +%Y%m%d).sql
```

## 📚 Additional Resources

- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)

---

**Note:** This guide assumes you're deploying to an Ubuntu/Debian-based server. Commands may vary slightly for other Linux distributions.
