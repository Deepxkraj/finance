# Finance App - Client

React frontend application for the Finance App built with Vite, TypeScript, and Tailwind CSS.

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework
- **React Router DOM** - Client-side routing
- **React Hook Form** - Form handling
- **Axios** - HTTP client
- **Framer Motion** - Animation library
- **Recharts** - Chart library

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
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

3. Update environment variables in `.env` as needed.

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Navbar.tsx      # Top navigation
│   └── Sidebar.tsx     # Side navigation
├── pages/              # Page components
│   ├── Login.tsx       # Login page
│   ├── Signup.tsx      # Signup page
│   └── Dashboard.tsx   # Dashboard page
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

### Features

- **Responsive Design** - Mobile-first approach with Tailwind CSS
- **Type Safety** - Full TypeScript support
- **Form Handling** - React Hook Form with validation
- **Routing** - React Router DOM for navigation
- **Animations** - Framer Motion for smooth transitions
- **Charts** - Recharts for data visualization
- **Custom Theme** - Tailwind config with custom colors

### Custom Colors

The app uses a custom color palette defined in `tailwind.config.js`:

- **Primary**: #4F46E5 (Indigo)
- **Accent**: #06B6D4 (Cyan)
- **Success**: #10B981 (Emerald)
- **Danger**: #EF4444 (Red)

### API Integration

The app is configured to proxy API requests to the backend server running on `http://localhost:3000`. All requests to `/api/*` will be automatically forwarded to the backend.
