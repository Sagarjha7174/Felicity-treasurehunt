module.exports = {
  apps: [
    {
      name: 'buzz-backend',
      script: './backend/index.js',
      cwd: '/home/nodes/infinium-treasurehunt1/',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
        PORT: 8082,
        FRONTEND: 'http://localhost:3002',
        BACKEND: 'http://localhost:8082'
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 8082,
        FRONTEND: 'https://tickets-felicity.iiit.ac.in',
        BACKEND: 'https://tickets-felicity.iiit.ac.in'
      },
      error_file: './backend/logs/error.log',
      out_file: './backend/logs/combined.log',
      log_file: './backend/logs/combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    },
    {
      name: 'buzz-frontend',
      script: 'npm',
      args: 'start',
      cwd: '/home/nodes/infinium-treasurehunt1/frontend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
        PORT: 3002,
        NEXT_PUBLIC_BACKEND_URL: 'http://localhost:8082'
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3002,
        NEXT_PUBLIC_BACKEND_URL: 'https://tickets-felicity.iiit.ac.in'
      },
      error_file: './frontend/logs/error.log',
      out_file: './frontend/logs/combined.log',
      log_file: './frontend/logs/combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ],

  deploy: {
    production: {
      user: 'node',
      host: 'tickets-felicity.iiit.ac.in',
      ref: 'origin/main',
      repo: 'git@github.com:Felicity-2025-IIITH/buzz-backend.git',
      path: '/var/www/production',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
