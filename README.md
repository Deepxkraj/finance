# Finance App Monorepo

A full-stack finance application with React frontend and Node.js backend.

## Project Structure

```
finance/
├── client/          # React + TypeScript + Vite frontend
├── server/          # Node.js + Express + TypeScript backend
├── .gitignore       # Git ignore rules
└── README.md        # This file
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB (local or cloud)

### Development Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd finance
   ```

2. **Set up environment variables:**
   - Copy `.env.example` to `.env` in both `client/` and `server/` directories
   - Update the values as needed

3. **Start development servers:**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm install
   npm run dev

   # Terminal 2 - Frontend
   cd client
   npm install
   npm run dev
   ```

4. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

## Tech Stack

### Frontend (client/)
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- React Hook Form
- Axios
- Framer Motion
- Recharts
- Context API for state management

### Backend (server/)
- Node.js
- Express
- TypeScript
- MongoDB (Mongoose)
- JWT Authentication with refresh tokens
- Bcrypt for password hashing
- CORS
- Express Validator
- HTTP-only cookies for refresh tokens

## Authentication Features

### Backend Authentication
- **User Registration**: POST `/api/auth/signup`
- **User Login**: POST `/api/auth/login`
- **Token Refresh**: POST `/api/auth/refresh`
- **User Logout**: POST `/api/auth/logout`
- **Password Security**: Bcrypt hashing with salt rounds
- **Token Management**: Short-lived access tokens (15m) + long-lived refresh tokens (7d)
- **Secure Cookies**: Refresh tokens stored in HTTP-only cookies

### Frontend Authentication
- **Protected Routes**: Automatic redirect to login for unauthenticated users
- **Token Management**: Automatic token refresh on API calls
- **User Context**: Global authentication state management
- **Form Validation**: Client-side validation with error messages
- **Responsive UI**: Beautiful forms with animations and loading states

## Available Scripts

### Client
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
