# TMDB CRUD Application

A comprehensive movie database application built with NestJS that integrates with The Movie Database (TMDB) API. This application provides full CRUD operations for managing movies, users, ratings, watchlists, and genres with authentication and caching capabilities.

## Features

- 🎬 **Movie Management**: Browse, search, and manage movie data from TMDB
- 👤 **User Authentication**: JWT-based authentication with local and passport strategies
- ⭐ **Rating System**: Users can rate movies and view ratings
- 📝 **Watchlist**: Personal watchlists for users to save movies
- 🏷️ **Genre Management**: Organize movies by genres
- 🚀 **Caching**: Redis caching for improved performance
- 📚 **API Documentation**: Swagger/OpenAPI documentation
- 🐳 **Docker Support**: Containerized deployment with Docker Compose

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Authentication**: JWT with Passport.js
- **API Documentation**: Swagger/OpenAPI
- **Validation**: Class Validator & Class Transformer
- **External API**: TMDB (The Movie Database)

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- TMDB API Key (get it from [TMDB](https://www.themoviedb.org/settings/api))

## Installation

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd tmdb
```

2. Create a `.env` file in the root directory:
```env
TMDB_API_KEY=your_tmdb_api_key_here
JWT_SECRET=your-jwt-secret-key
NODE_ENV=development
```

3. Start the application with Docker Compose:
```bash
docker-compose up -d
```

The application will be available at `http://localhost:8080`

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=tmdb_user
DATABASE_PASSWORD=tmdb_password
DATABASE_NAME=tmdb_db
REDIS_HOST=localhost
REDIS_PORT=6379
TMDB_API_KEY=your_tmdb_api_key_here
JWT_SECRET=your-jwt-secret-key
```

3. Start PostgreSQL and Redis services

4. Run the application:
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## API Documentation

Once the application is running, you can access the Swagger API documentation at: