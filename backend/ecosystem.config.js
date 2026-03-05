module.exports = {
  apps: [
    {
      name: 'buzz-backend',
      script: 'index.js',
      cwd: '/home/nodes/infinium-treasurehunt1/backend',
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
      error_file: './logs/error.log',
      out_file: './logs/combined.log',
      log_file: './logs/combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
