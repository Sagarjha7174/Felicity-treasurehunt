module.exports = {
  apps: [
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
        NODE_ENV: 'production',
        PORT: 3002,
        NEXT_PUBLIC_BACKEND_URL: 'http://localhost:8082'
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3002,
        NEXT_PUBLIC_BACKEND_URL: 'https://tickets-felicity.iiit.ac.in'
      },
      error_file: './logs/error.log',
      out_file: './logs/combined.log',
      log_file: './logs/combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
