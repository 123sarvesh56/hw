# Full-Stack Authentication System

A complete authentication system with user management, built with React frontend and Node.js/Express backend.

## Features

- **JWT Token Authentication**: Secure token-based authentication system
- **User Registration & Login**: Complete auth flow with form validation
- **Database Relationships**: 1:1 relationship between auth_user and teachers tables
- **Protected Routes**: Token-based API protection
- **Responsive Design**: Modern UI that works on all devices
- **Data Tables**: Interactive tables with search functionality

## Database Schema

### auth_user table
- `id` (Primary Key)
- `email` (Unique)
- `first_name`
- `last_name`
- `password` (hashed)
- `created_at`
- `updated_at`

### teachers table
- `id` (Primary Key)
- `user_id` (Foreign Key to auth_user.id)
- `university_name`
- `gender`
- `year_joined`
- `created_at`
- `updated_at`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user and create teacher profile
- `POST /api/auth/login` - Login user and get JWT token

### Protected Routes (Require Authorization header)
- `GET /api/users` - Get all users
- `GET /api/teachers` - Get all teachers with user data

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fullstack-auth-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```

   This will start both the React frontend (port 5173) and Express backend (port 3001).

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## Project Structure

```
src/
├── components/           # Reusable React components
│   └── Navigation.tsx   # Navigation bar
├── contexts/            # React contexts
│   └── AuthContext.tsx  # Authentication context
├── pages/               # Page components
│   ├── LoginPage.tsx    # Login form
│   ├── RegisterPage.tsx # Registration form
│   ├── Dashboard.tsx    # Users dashboard
│   └── TeachersPage.tsx # Teachers data table
├── server/              # Backend server
│   └── index.js         # Express server with API routes
└── App.tsx              # Main app component
```

## Technologies Used

- **Frontend**: React 18, TypeScript, Tailwind CSS, React Router
- **Backend**: Node.js, Express.js, SQLite
- **Authentication**: JWT tokens, bcrypt password hashing
- **UI**: Lucide React icons, responsive design

## Usage

1. **Register**: Create a new account with teacher information
2. **Login**: Sign in with email and password
3. **Dashboard**: View user statistics and recent registrations
4. **Teachers**: Browse all teachers with search functionality

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- Input validation and sanitization
- CORS protection

## Development Notes

This implementation provides all the functionality requested in the interview task:
- ✅ Complete authentication system (Register, Login APIs)
- ✅ JWT token-based authentication
- ✅ Database with auth_user and teachers tables (1:1 relationship)
- ✅ Single POST API for creating related records
- ✅ React frontend with auth modules and data tables
- ✅ Professional, creative UI design

The SQLite database is used instead of PostgreSQL/MySQL for compatibility with the development environment, but the schema and relationships are identical to what would be used in production.