export const BACKEND = process.env.NODE_ENV === 'production' 
  ? 'https://tickets-felicity.iiit.ac.in' 
  : 'http://localhost:8082';

export const FRONTEND = process.env.NODE_ENV === 'production'
  ? 'https://tickets-felicity.iiit.ac.in'
  : 'http://localhost:3002';
