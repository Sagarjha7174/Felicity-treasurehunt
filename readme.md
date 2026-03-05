# Felicity Treasure Hunt Application

A full-stack web application for managing treasure hunt events during Felicity fest at IIIT Hyderabad.

## 🏗️ Tech Stack

**Frontend:**
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Flowbite React

**Backend:**
- Node.js
- Express.js
- MySQL 8.0
- CAS Authentication
- Google OAuth

**Process Manager:**
- PM2 (for production deployment)

## 📚 Documentation

This project has comprehensive setup guides for different deployment scenarios:

### 🏠 [Local Development Setup](./README-LOCALHOST.md)
Complete guide for running the application on your local machine (localhost) for development purposes.

**Topics covered:**
- Prerequisites installation
- Database setup
- Environment configuration
- Running in development mode
- Troubleshooting common issues

👉 **Start here if you're a developer setting up the project for the first time**

### 🚀 [Server Deployment with PM2](./README-SERVER.md)
Comprehensive guide for deploying the application to a production server using PM2.

**Topics covered:**
- Server prerequisites
- Production environment setup
- PM2 process management
- Nginx reverse proxy configuration
- SSL certificate setup
- Monitoring and maintenance
- Security best practices

👉 **Use this guide when deploying to a production server**

## 🌐 Production URLs

- **Domain:** https://tickets-felicity.iiit.ac.in/
- **Frontend Port:** 3002
- **Backend Port:** 8082

## 📂 Project Structure

```
Felicity-treasurehunt/
├── backend/                 # Express.js backend
│   ├── .env.example        # Example environment variables
│   ├── index.js            # Entry point
│   ├── package.json
│   ├── database/           
│   │   └── creator.sql     # Database schema
│   └── endpoints/          # API routes
│       └── login.js
├── frontend/               # Next.js frontend
│   ├── .env.example        # Example environment variables
│   ├── package.json
│   ├── src/
│   │   ├── app/            # Next.js app router pages
│   │   └── components/     # React components
│   └── public/             # Static assets
├── ecosystem.config.js     # PM2 configuration
├── README.md               # This file
├── README-LOCALHOST.md     # Local development guide
└── README-SERVER.md        # Server deployment guide
```

## 🚀 Quick Start

### For Local Development

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Felicity-treasurehunt

# 2. Follow the detailed guide
# See README-LOCALHOST.md for complete instructions
```

### For Production Deployment

```bash
# 1. Ensure server prerequisites are met
# 2. Follow the detailed guide
# See README-SERVER.md for complete instructions
```

## ⚙️ Environment Variables

This project uses environment variables for configuration. **Never commit actual `.env` files** - they are already in `.gitignore`.

### Backend (.env)
```bash
NODE_ENV=development|production
FRONTEND=http://localhost:3002
BACKEND=http://localhost:8082
MYSQL_PASSWORD=your_password
GOOGLE_CLIENT_ID=your_client_id
```

### Frontend (.env)
```bash
NODE_ENV=development|production
NEXT_PUBLIC_BACKEND_URL=http://localhost:8082
```

**Example files are provided:**
- `backend/.env.example`
- `frontend/.env.example`

Copy these files to `.env` and update with your actual values.

## 🔒 Security

- ✅ All `.env` files are in `.gitignore`
- ✅ Never commit sensitive credentials
- ✅ Use strong passwords for production
- ✅ Keep dependencies updated
- ✅ Follow security best practices in deployment guide

## 📊 Features

- User authentication (CAS & Google OAuth)
- Event management
- Task creation and tracking
- Response collection
- Admin dashboard
- Club dashboard
- Leaderboard system
- User dashboard

## 🛠️ Development Commands

### Backend
```bash
cd backend
npm install          # Install dependencies
npm run dev          # Start development server
```

### Frontend
```bash
cd frontend
npm install          # Install dependencies
npm run dev          # Start development server (port 3002)
npm run build        # Build for production
npm start            # Start production server
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is part of Felicity - The Annual Cultural Fest of IIIT Hyderabad.

## 🆘 Support

For issues and questions:

1. Check the appropriate README:
   - [README-LOCALHOST.md](./README-LOCALHOST.md) for local development issues
   - [README-SERVER.md](./README-SERVER.md) for deployment issues
2. Check existing issues in the repository
3. Create a new issue if needed

## 👥 Team

Developed and maintained by the Felicity Tech Team, IIIT Hyderabad.

---

**Quick Links:**
- [Local Development Setup](./README-LOCALHOST.md) - For developers
- [Server Deployment Guide](./README-SERVER.md) - For production deployment
- [Frontend Code](./frontend/src/)
- [Backend Code](./backend/)
- [Database Schema](./backend/database/creator.sql)
