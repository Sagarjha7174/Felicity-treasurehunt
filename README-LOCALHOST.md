# Felicity Treasure Hunt - Local Development Setup

This guide will help you run the Felicity Treasure Hunt application on your localhost for development purposes.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MySQL Server** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/mysql/)

Verify installations:
```bash
node --version
npm --version
mysql --version
```

## 🗄️ Database Setup

### Step 1: Start MySQL Server

**Linux/Mac:**
```bash
sudo systemctl start mysql
# OR
sudo service mysql start
```

**Windows:**
```bash
net start mysql
```

### Step 2: Create Database

```bash
# Connect to MySQL
mysql -u root -p
```

Enter your MySQL root password when prompted.

### Step 3: Load Database Schema

In the MySQL prompt:
```sql
-- Load the database structure
source backend/database/creator.sql;

-- Verify the database was created
SHOW DATABASES;
USE ticketing;
SHOW TABLES;

-- Exit MySQL
exit;
```

## ⚙️ Environment Configuration

### Backend Environment Setup

1. Navigate to the backend folder:
```bash
cd backend
```

2. Create `.env` file from example:
```bash
cp .env.example .env
```

3. Edit the `.env` file with your local configuration:
```bash
# Backend Environment Variables

# Node Environment
NODE_ENV=development

# Frontend URL (where your Next.js app runs)
FRONTEND=http://localhost:3002

# Backend URL (where this Express server runs)
BACKEND=http://localhost:8082

# MySQL Database Password
MYSQL_PASSWORD=your_mysql_root_password_here

# Google OAuth Client ID (if using Google login)
GOOGLE_CLIENT_ID=your_google_client_id_here
```

**Important:** Replace `your_mysql_root_password_here` with your actual MySQL root password.

### Frontend Environment Setup

1. Navigate to the frontend folder:
```bash
cd ../frontend
```

2. Create `.env` file from example:
```bash
cp .env.example .env
```

3. Edit the `.env` file:
```bash
# Frontend Environment Variables

# Node Environment
NODE_ENV=development

# Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:8082
```

## 📦 Install Dependencies

### Install Backend Dependencies

```bash
cd backend
npm install
```

### Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## 🚀 Running the Application

You need to run both backend and frontend servers simultaneously.

### Option 1: Run in Separate Terminals (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
The backend will start on `http://localhost:8082`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:3002`

### Option 2: Run with PM2 (Production-like Environment)

If you want to test with PM2 locally:

1. Install PM2 globally:
```bash
npm install -g pm2
```

2. Start both services:
```bash
# From the project root
pm2 start ecosystem.config.js
```

3. Monitor the applications:
```bash
pm2 status
pm2 logs
pm2 monit
```

4. Stop the applications:
```bash
pm2 stop all
```

## 🌐 Access the Application

Once both servers are running:

- **Frontend (User Interface):** [http://localhost:3002](http://localhost:3002)
- **Backend (API):** [http://localhost:8082](http://localhost:8082)

## 🧪 Testing the Setup

1. Open your browser and go to `http://localhost:3002`
2. Try logging in (if authentication is configured)
3. Check the browser console for any errors
4. Check terminal outputs for backend logs

## 🔧 Common Issues and Solutions

### Port Already in Use

If you get an error that port 3002 or 8082 is already in use:

**Find and kill the process:**
```bash
# Linux/Mac
lsof -ti:3002 | xargs kill -9
lsof -ti:8082 | xargs kill -9

# Windows
netstat -ano | findstr :3002
taskkill /PID <PID> /F
```

### MySQL Connection Error

- Verify MySQL is running: `sudo systemctl status mysql`
- Check the MySQL password in your `.env` file
- Ensure the database was created successfully

### Module Not Found Errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Environment Variables Not Loading

- Ensure `.env` files are in the correct directories (backend/.env and frontend/.env)
- Restart the servers after changing `.env` files
- Check that `.env` files are not in `.gitignore` during development

## 📂 Project Structure

```
Felicity-treasurehunt/
├── backend/
│   ├── .env              # Backend environment variables (create this)
│   ├── .env.example      # Example environment file
│   ├── index.js          # Backend entry point
│   ├── package.json
│   ├── database/
│   │   └── creator.sql   # Database schema
│   └── endpoints/
│       └── login.js      # API endpoints
├── frontend/
│   ├── .env              # Frontend environment variables (create this)
│   ├── .env.example      # Example environment file
│   ├── package.json
│   ├── src/
│   │   ├── app/          # Next.js pages
│   │   └── components/   # React components
│   └── public/           # Static assets
└── ecosystem.config.js   # PM2 configuration (optional for local)
```

## 🛠️ Development Commands

### Backend Commands
```bash
cd backend
npm run dev      # Start development server
npm start        # Start production server
```

### Frontend Commands
```bash
cd frontend
npm run dev      # Start development server (port 3002)
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run linter
```

## 📝 Notes

- **Hot Reload:** The development servers support hot reload - changes to code will automatically refresh
- **Database Changes:** If you modify the database schema, you'll need to re-run the SQL file or manually update the database
- **Environment Variables:** Never commit actual `.env` files to git - they're already in `.gitignore`
- **Google OAuth:** If using Google authentication, you'll need to set up OAuth credentials in Google Cloud Console

## 🆘 Getting Help

If you encounter issues:

1. Check the terminal outputs for error messages
2. Verify all prerequisites are installed correctly
3. Ensure MySQL is running and accessible
4. Check that all environment variables are set correctly
5. Try deleting `node_modules` and reinstalling dependencies

## 📚 Next Steps

Once you have the application running locally:

- Explore the codebase in the `backend/` and `frontend/` directories
- Check out the API endpoints in `backend/endpoints/`
- Modify the frontend components in `frontend/src/components/`
- Test different features and functionalities

For deploying to a production server, see [README-SERVER.md](./README-SERVER.md).
