import 'reflect-metadata';

// Mock environment variables for testing
process.env.JWT_SECRET = 'test-secret';
process.env.DATABASE_HOST = 'localhost';
process.env.DATABASE_PORT = '5432';
process.env.DATABASE_USERNAME = 'test';
process.env.DATABASE_PASSWORD = 'test';
process.env.DATABASE_NAME = 'test_db';
process.env.TMDB_API_KEY = 'test-api-key';