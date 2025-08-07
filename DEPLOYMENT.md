# 🚀 Deployment Guide

This guide provides detailed instructions for deploying the Attendance Portal to various platforms.

## 📋 Prerequisites

- Node.js 16+ installed
- MongoDB database (local or cloud)
- Git repository access
- SSL certificate for production

## 🌐 Production Environment Setup

### **Environment Variables**

#### Backend (.env)
```env
# Server Configuration
NODE_ENV=production
PORT=5000

# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/attendance_portal

# Security
JWT_SECRET=your-super-secure-jwt-secret-key-here

# CORS
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend (.env.production)
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_APP_NAME=Attendance Portal
REACT_APP_VERSION=1.0.0
```

## 🖥️ Server Deployment (Backend)

### **Option 1: Traditional VPS/Server**

1. **Install Dependencies**
   ```bash
   cd Backend
   npm install --production
   ```

2. **Setup PM2 for Process Management**
   ```bash
   npm install -g pm2
   pm2 start index.js --name "attendance-api"
   pm2 startup
   pm2 save
   ```

3. **Setup Nginx Reverse Proxy**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### **Option 2: Docker Deployment**

1. **Build Docker Image**
   ```bash
   cd Backend
   docker build -t attendance-api .
   ```

2. **Run with Docker Compose**
   ```yaml
   version: '3.8'
   services:
     api:
       build: ./Backend
       ports:
         - "5000:5000"
       environment:
         - NODE_ENV=production
         - MONGO_URI=mongodb://mongo:27017/attendance_portal
       depends_on:
         - mongo
     
     mongo:
       image: mongo:4.4
       volumes:
         - mongo_data:/data/db
   
   volumes:
     mongo_data:
   ```

### **Option 3: Cloud Platforms**

#### **Heroku**
```bash
# Install Heroku CLI
heroku create attendance-portal-api
heroku config:set NODE_ENV=production
heroku config:set MONGO_URI=your-mongodb-uri
heroku config:set JWT_SECRET=your-secret-key
git push heroku main
```

#### **AWS EC2 with CodeDeploy**
```yaml
# appspec.yml
version: 0.0
os: linux
files:
  - source: /
    destination: /home/ec2-user/attendance-portal
hooks:
  BeforeInstall:
    - location: scripts/install_dependencies.sh
  ApplicationStart:
    - location: scripts/start_server.sh
  ApplicationStop:
    - location: scripts/stop_server.sh
```

## 🌍 Frontend Deployment

### **Option 1: Static Hosting (Netlify/Vercel)**

1. **Build for Production**
   ```bash
   cd Frontend
   npm run build
   ```

2. **Deploy to Netlify**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=build
   ```

3. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

### **Option 2: Traditional Web Server**

1. **Build and Transfer**
   ```bash
   npm run build
   scp -r build/* user@server:/var/www/html/
   ```

2. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       root /var/www/html;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       location /api {
           proxy_pass http://localhost:5000;
       }
   }
   ```

### **Option 3: CDN Deployment**

1. **AWS S3 + CloudFront**
   ```bash
   aws s3 sync build/ s3://your-bucket-name --delete
   aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
   ```

## 🗄️ Database Setup

### **MongoDB Atlas (Recommended)**

1. **Create Cluster**
   - Sign up at https://cloud.mongodb.com
   - Create a new cluster
   - Set up database user and network access

2. **Get Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/attendance_portal
   ```

### **Self-hosted MongoDB**

1. **Install MongoDB**
   ```bash
   # Ubuntu/Debian
   wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -
   sudo apt-get install -y mongodb-org
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

2. **Secure Installation**
   ```bash
   mongo
   use admin
   db.createUser({
     user: "admin",
     pwd: "secure_password",
     roles: ["userAdminAnyDatabase"]
   })
   ```

## 🔒 SSL Certificate Setup

### **Let's Encrypt (Free)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

### **Cloudflare (Recommended)**
1. Add domain to Cloudflare
2. Update nameservers
3. Enable SSL/TLS encryption
4. Set SSL mode to "Flexible" or "Full"

## 📊 Monitoring & Logging

### **PM2 Monitoring**
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 100M
pm2 set pm2-logrotate:retain 7
pm2 monit
```

### **Application Monitoring**
```javascript
// Add to index.js
const morgan = require('morgan');
app.use(morgan('combined', {
  stream: fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' })
}));
```

### **Health Check Endpoint**
```javascript
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

## 🔄 CI/CD Pipeline

### **GitHub Actions**
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    
    - name: Install Backend Dependencies
      run: |
        cd Backend
        npm install
    
    - name: Install Frontend Dependencies
      run: |
        cd Frontend
        npm install
    
    - name: Build Frontend
      run: |
        cd Frontend
        npm run build
    
    - name: Deploy to Server
      uses: appleboy/ssh-action@v0.1.4
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /path/to/attendance-portal
          git pull origin main
          cd Backend && npm install --production
          cd ../Frontend && npm install && npm run build
          pm2 restart attendance-api
```

## 🚨 Backup Strategy

### **Database Backup**
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="mongodb://localhost:27017/attendance_portal" --out="/backups/mongo_$DATE"
find /backups -name "mongo_*" -mtime +7 -exec rm -rf {} \;
```

### **Application Backup**
```bash
# Backup application files
tar -czf "/backups/app_$(date +%Y%m%d_%H%M%S).tar.gz" /path/to/attendance-portal
```

## 🔧 Performance Optimization

### **Backend Optimization**
- Enable gzip compression
- Implement caching with Redis
- Use database indexing
- Optimize API queries

### **Frontend Optimization**
- Enable code splitting
- Implement lazy loading
- Optimize images and assets
- Use CDN for static files

## 📈 Scaling Considerations

### **Horizontal Scaling**
- Load balancer configuration
- Database clustering
- Session management with Redis
- Microservices architecture

### **Vertical Scaling**
- Server resource monitoring
- Database performance tuning
- Application profiling
- Memory optimization

## 🚨 Troubleshooting

### **Common Issues**
1. **CORS Errors**: Check FRONTEND_URL environment variable
2. **Database Connection**: Verify MONGO_URI and network access
3. **JWT Issues**: Ensure JWT_SECRET is properly set
4. **File Permissions**: Check read/write permissions for logs

### **Debug Commands**
```bash
# Check PM2 processes
pm2 list
pm2 logs attendance-api

# Check system resources
htop
df -h
free -m

# Check network connectivity
netstat -tlnp
curl -I http://localhost:5000/health
```

---

For additional support, refer to the main README.md or contact the development team.