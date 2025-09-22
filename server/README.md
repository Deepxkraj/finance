# Finance App - Server

Node.js backend API for the Finance App built with Express, TypeScript, and MongoDB.

## Tech Stack

- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Update environment variables in `.env`:
   - Set your MongoDB connection string
   - Configure JWT secret
   - Set other required environment variables

### Development

Start the development server with hot reload:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

### Project Structure

```
src/
├── middleware/         # Custom middleware
│   ├── auth.ts        # JWT authentication
│   └── validation.ts  # Input validation
├── routes/            # API routes
│   └── health.ts      # Health check endpoint
├── types/             # TypeScript type definitions
│   └── index.ts       # Common types
└── index.ts           # Main application entry point
```

### API Endpoints

#### Health Check
- `GET /api/health` - Server health status

### Environment Variables

Create a `.env` file in the server directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/finance-app

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# CORS
CLIENT_URL=http://localhost:5173
```

### Database Connection

The server automatically connects to MongoDB on startup. Make sure MongoDB is running locally or provide a cloud connection string in the environment variables.

### Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Error Handling

All API responses follow a consistent format:

```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "error": string
}
```

### Development Notes

- The server uses TypeScript with strict type checking
- Hot reload is enabled during development
- CORS is configured to allow requests from the frontend
- All routes are prefixed with `/api`
- Input validation is handled using express-validator
