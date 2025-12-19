# NOTEFY Backend Architecture - Complete Recreation Guide

This guide walks you through recreating the NOTEFY Q&A note-taking backend system from scratch. The architecture uses **Node.js**, **Express.js**, **TypeScript**, **Prisma ORM**, **PostgreSQL**, and **JWT authentication**.

---

## Architecture Overview

```mermaid
graph TB
    Client[Client Application] -->|HTTP Requests| Express[Express Server]
    Express -->|Routes| Auth[Auth Routes]
    Express -->|Routes| Notebooks[Notebook Routes]
    Express -->|Routes| Notes[Note Routes]
    
    Auth -->|JWT Middleware| AuthCtrl[Auth Controller]
    Notebooks -->|JWT Middleware| NotebookCtrl[Notebook Controller]
    Notes -->|JWT Middleware| NoteCtrl[Note Controller]
    
    AuthCtrl -->|Prisma Client| DB[(PostgreSQL)]
    NotebookCtrl -->|Prisma Client| DB
    NoteCtrl -->|Prisma Client| DB
    
    subgraph Security Layer
        Helmet[Helmet - Security Headers]
        RateLimit[Rate Limiting]
        CORS[CORS Policy]
    end
```

---

## Step 1: Project Initialization & Environment Setup

### 1. What to Implement
Initialize a Node.js project with TypeScript, install dependencies, and configure the development environment.

### 2. What Does This Step Do?
This step creates the foundation of your project by setting up the package manager, TypeScript compiler, and all necessary libraries for building a secure REST API.

### 3. What Does This Part of Code Do?

**package.json:**
```json
{
  "name": "notefy-backend",
  "version": "1.0.0",
  "description": "Backend for Q&A Note Taking System",
  "main": "dist/server.js",
  "scripts": {
    "start": "node dist/server.js",
    "dev": "nodemon src/server.ts",
    "build": "tsc"
  },
  "dependencies": {
    "@prisma/client": "^7.2.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-rate-limit": "^8.2.1",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "morgan": "^1.10.0",
    "prisma": "^7.2.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/morgan": "^1.9.9",
    "@types/node": "^20.10.4",
    "nodemon": "^3.0.2",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
```

**Key Dependencies Explained:**
- `express`: Web framework for building REST APIs
- `@prisma/client` & `prisma`: ORM for type-safe database access
- `bcryptjs`: Password hashing library
- `jsonwebtoken`: JWT token generation/verification
- `helmet`: Sets security HTTP headers
- `cors`: Enables Cross-Origin Resource Sharing
- `express-rate-limit`: Prevents brute-force attacks
- `morgan`: HTTP request logger
- `dotenv`: Environment variable management

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### 4. Best Practices & Security Considerations

**Best Practices:**
- Use `^` in version numbers for automatic minor/patch updates
- Separate `dependencies` (production) from `devDependencies` (development)
- Use TypeScript for type safety and better code quality
- Enable `strict` mode in TypeScript to catch errors early

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Outdated dependencies with known CVEs
  - **Fix**: Regularly run `npm audit` and `npm audit fix`
- **Vulnerability**: Exposing sensitive data in package.json
  - **Fix**: Never commit `.env` files; use `.gitignore`

### 5. How to Implement Code for This Step

```bash
# Initialize project
mkdir notefy-backend
cd notefy-backend
npm init -y

# Install production dependencies
npm install express @prisma/client bcryptjs cors dotenv express-rate-limit helmet jsonwebtoken morgan prisma

# Install development dependencies
npm install -D @types/bcryptjs @types/cors @types/express @types/jsonwebtoken @types/morgan @types/node nod实验 ts-node typescript

# Initialize TypeScript
npx tsc --init

# Create project structure
mkdir src
mkdir src/config src/controllers src/middleware src/routes
touch src/server.ts src/app.ts
```

### 6. Technologies/Concepts to Master

1. **Node.js Event Loop**: Understanding asynchronous programming
2. **npm/package management**: Dependency management, semantic versioning
3. **TypeScript**: Static typing, interfaces, generics
4. **Module systems**: CommonJS vs ES Modules
5. **Environment variables**: Configuration management

### 7. Resources to Learn Deeply

- [Node.js Official Docs](https://nodejs.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [npm Documentation](https://docs.npmjs.com/)
- [The Net Ninja - TypeScript Tutorial](https://www.youtube.com/playlist?list=PL4cUxeGkcC9gUgr39Q_yD6v-bSyMwKPUI)
- [Traversy Media - Node.js Crash Course](https://www.youtube.com/watch?v=fBNz5xF-Kx4)

---

## Step 2: Database Schema Design with Prisma

### 1. What to Implement
Design and implement the database schema using Prisma ORM with PostgreSQL, defining models for Users, Notebooks, Resources, and ResourceLogs.

### 2. What Does This Step Do?
Prisma acts as a type-safe ORM (Object-Relational Mapping) that translates your schema into database tables and provides a client for querying data. It generates TypeScript types automatically, preventing runtime errors.

### 3. What Does This Part of Code Do?

**prisma/schema.prisma:**
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  username  String   @unique
  email     String?  @unique
  password  String
  createdAt DateTime @default(now())
  
  notebooks Notebook[]
  resources Resource[]
}

model Notebook {
  id          String   @id @default(uuid())
  title       String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  resources   Resource[]
}

enum ResourceType {
  TEXT
  VIDEO
  LINK
  QNA
}

model Resource {
  id               String       @id @default(uuid())
  type             ResourceType @default(TEXT)
  url              String?      
  title            String?
  summary          String?
  
  isRevised        Boolean      @default(false)
  revisionCount    Int          @default(0)
  lastRevisedAt    DateTime?
  nextRevisionDate DateTime?
  
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt
  
  notebookId       String
  notebook         Notebook     @relation(fields: [notebookId], references: [id], onDelete: Cascade)
  
  userId           String
  user             User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  logs             ResourceLog[]
}

model ResourceLog {
  id         String   @id @default(uuid())
  content    String
  createdAt  DateTime @default(now())
  
  resourceId String
  resource   Resource @relation(fields: [resourceId], references: [id], onDelete: Cascade)
}
```

**Code Breakdown:**
- `@id @default(uuid())`: Primary key with auto-generated UUID
- `@unique`: Enforces uniqueness constraint
- `@relation`: Defines foreign key relationships
- `onDelete: Cascade`: Automatically deletes related records
- `@updatedAt`: Auto-updates timestamp on record modification
- `enum ResourceType`: Restricts values to predefined options

### 4. Best Practices & Security Considerations

**Best Practices:**
- Use UUIDs instead of auto-incrementing IDs (prevents enumeration attacks)
- Always use `@updatedAt` for audit trails
- Use `onDelete: Cascade` carefully (can lead to unintended data loss)
- Make email optional initially, but enforce uniqueness when present
- Use enums for fixed value sets (type safety + database constraints)

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Auto-incrementing IDs expose total record count
  - **Fix**: Use UUIDs (`@default(uuid())`)
- **Vulnerability**: Missing cascade deletes leave orphaned records
  - **Fix**: Define `onDelete: Cascade` on foreign keys
- **Vulnerability**: No data validation at schema level
  - **Fix**: Use Prisma validators and application-level validation

### 5. How to Implement Code for This Step

```bash
# Initialize Prisma
npx prisma init

# This creates:
# - prisma/schema.prisma
# - .env file with DATABASE_URL

# Update .env with your PostgreSQL connection
# DATABASE_URL="postgresql://username:password@localhost:5432/notefy_db"

# Create the database schema
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate
```

**Create Prisma Client Configuration (src/config/prisma.ts):**
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
```

### 6. Technologies/Concepts to Master

1. **Relational Database Design**: Normalization, foreign keys, indexes
2. **ORMs**: How ORMs translate objects to SQL
3. **Prisma Schema Language**: Syntax and directives
4. **Database Migrations**: Version control for database schemas
5. **PostgreSQL**: ACID properties, transactions, constraints
6. **Data Modeling**: One-to-many, many-to-many relationships

### 7. Resources to Learn Deeply

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Database Design Course - freeCodeCamp](https://www.youtube.com/watch?v=ztHopE5Wnpc)
- [Prisma Crash Course - Traversy Media](https://www.youtube.com/watch?v=RebA5J-rlwg)
- [SQL vs NoSQL - Fireship](https://www.youtube.com/watch?v=ruz-vK8IesE)

---

## Step 3: Environment Configuration & Security

### 1. What to Implement
Create environment variable management system for sensitive configuration data like database URLs, JWT secrets, and port numbers.

### 2. What Does This Step Do?
Separates configuration from code, allowing different settings for development, testing, and production environments without code changes. Prevents hardcoding secrets in source code.

### 3. What Does This Part of Code Do?

**.env file:**
```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/notefy_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NODE_ENV="development"
```

**src/config/env.ts:**
```typescript
import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'supersecretkey',
  nodeEnv: process.env.NODE_ENV || 'development',
};
```

**Code Breakdown:**
- `dotenv.config()`: Loads variables from `.env` into `process.env`
- `process.env.PORT || 5000`: Fallback to default if env var not set
- Centralized config object for easy access throughout app

### 4. Best Practices & Security Considerations

**Best Practices:**
- Never commit `.env` to version control
- Create `.env.example` with dummy values for documentation
- Use strong, random JWT secrets (minimum 256 bits)
- Validate required environment variables on startup
- Use different `.env` files for different environments

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Weak JWT secret (e.g., "secret123")
  - **Fix**: Generate cryptographically secure random string:
    ```bash
    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
    ```
- **Vulnerability**: Exposing `.env` in Git
  - **Fix**: Add to `.gitignore`:
    ```
    .env
    .env.local
    .env.*.local
    ```
- **Vulnerability**: Missing environment variables crash app
  - **Fix**: Validate on startup:
    ```typescript
    const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];
    requiredEnvVars.forEach(envVar => {
      if (!process.env[envVar]) {
        throw new Error(`Missing required environment variable: ${envVar}`);
      }
    });
    ```

### 5. How to Implement Code for This Step

```bash
# Create .env file
touch .env

# Create .env.example for documentation
touch .env.example

# Add .env to .gitignore
echo ".env" >> .gitignore
```

**.env.example:**
```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
JWT_SECRET="generate-a-secure-random-string-here"
NODE_ENV="development"
```

### 6. Technologies/Concepts to Master

1. **Environment Variables**: OS-level configuration
2. **Twelve-Factor App Methodology**: Config management best practices
3. **Cryptography Basics**: Random number generation, entropy
4. **Git Security**: Preventing secret leaks
5. **Configuration Management**: Environment-specific configs

### 7. Resources to Learn Deeply

- [The Twelve-Factor App](https://12factor.net/)
- [dotenv Documentation](https://github.com/motdotla/dotenv)
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [Environment Variables Explained](https://www.youtube.com/watch?v=5iWhQWVXosU)

---

## Step 4: Express Server Setup with Security Middleware

### 1. What to Implement
Create the Express application with security middleware (Helmet, CORS, rate limiting) and request logging.

### 2. What Does This Step Do?
Sets up the web server that handles HTTP requests, applies security headers, prevents common attacks, and logs all incoming requests for debugging and monitoring.

### 3. What Does This Part of Code Do?

**src/app.ts:**
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes';
import notebookRoutes from './routes/notebookRoutes';
import noteRoutes from './routes/noteRoutes';

const app = express();

// Middleware
app.use(express.json()); // Parse JSON request bodies
app.use(cors()); // Enable CORS
app.use(helmet()); // Set security headers
app.use(morgan('dev')); // Log HTTP requests

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Max 100 requests per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});
app.use(limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notebooks', notebookRoutes);
app.use('/api/notes', noteRoutes);

app.get('/', (req, res) => {
  res.send('NOTEFY API is running');
});

export default app;
```

**src/server.ts:**
```typescript
import app from './app';
import { config } from './config/env';

const startServer = async () => {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
};

startServer();
```

**Code Breakdown:**
- `express.json()`: Parses incoming JSON payloads
- `cors()`: Allows cross-origin requests (configure for production)
- `helmet()`: Sets 15+ security headers (XSS protection, CSP, etc.)
- `morgan('dev')`: Logs requests in development format
- `rateLimit()`: Prevents brute-force attacks by limiting requests
- Modular route separation for maintainability

### 4. Best Practices & Security Considerations

**Best Practices:**
- Separate `app.ts` (Express config) from `server.ts` (server startup) for testing
- Use middleware in correct order (body parser before routes)
- Configure CORS properly for production (don't allow all origins)
- Use environment-specific logging (detailed in dev, JSON in production)

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Open CORS policy (`cors()` allows all origins)
  - **Fix**: Whitelist specific origins:
    ```typescript
    app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
      credentials: true
    }));
    ```
- **Vulnerability**: No request size limit (DoS via large payloads)
  - **Fix**: Limit body size:
    ```typescript
    app.use(express.json({ limit: '10kb' }));
    ```
- **Vulnerability**: Weak rate limiting (100 req/15min is high)
  - **Fix**: Adjust based on endpoint sensitivity:
    ```typescript
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 5, // Only 5 login attempts per 15 minutes
    });
    app.use('/api/auth/login', authLimiter);
    ```
- **Vulnerability**: Missing input validation
  - **Fix**: Use libraries like `express-validator` or `joi`

### 5. How to Implement Code for This Step

Create the files as shown above, then test:

```bash
# Run in development mode
npm run dev

# Test the server
curl http://localhost:5000/
```

### 6. Technologies/Concepts to Master

1. **HTTP Protocol**: Methods, status codes, headers
2. **Middleware Pattern**: Request/response pipeline
3. **CORS**: Same-origin policy, preflight requests
4. **Security Headers**: CSP, HSTS, X-Frame-Options
5. **Rate Limiting Algorithms**: Token bucket, sliding window
6. **Express.js Architecture**: Routing, middleware chain

### 7. Resources to Learn Deeply

- [Express.js Documentation](https://expressjs.com/)
- [Helmet.js Security](https://helmetjs.github.io/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [HTTP Crash Course - Traversy Media](https://www.youtube.com/watch?v=iYM2zFP3Zn0)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

---

## Step 5: JWT Authentication System

### 1. What to Implement
Build user registration and login system with password hashing (bcrypt) and JWT token generation for stateless authentication.

### 2. What Does This Step Do?
Allows users to create accounts with securely hashed passwords and receive JWT tokens for authenticating subsequent requests without server-side session storage.

### 3. What Does This Part of Code Do?

**src/controllers/authController.ts:**
```typescript
import { Request, Response } from 'express';
import prisma from '../config/prisma';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { config } from '../config/env';

const generateToken = (id: string) => {
  return jwt.sign({ id }, config.jwtSecret, { expiresIn: '30d' });
};

export const register = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  try {
    // Check if user exists
    const userExists = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
    });

    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      token: generateToken(user.id),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
```

**src/middleware/authMiddleware.ts:**
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export interface AuthRequest extends Request {
  user?: any;
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};
```

**src/routes/authRoutes.ts:**
```typescript
import express from 'express';
import { register, login } from '../controllers/authController';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

export default router;
```

**Code Breakdown:**
- `bcrypt.genSalt(10)`: Generates salt with 10 rounds (2^10 iterations)
- `bcrypt.hash()`: Hashes password with salt (one-way function)
- `bcrypt.compare()`: Compares plaintext with hash securely
- `jwt.sign()`: Creates signed token with payload and expiration
- `jwt.verify()`: Validates token signature and expiration
- `req.user = decoded`: Attaches user data to request for downstream use

### 4. Best Practices & Security Considerations

**Best Practices:**
- Never store plaintext passwords
- Use bcrypt with at least 10 rounds (balance security vs performance)
- Set reasonable token expiration (30 days for web, 7 days for mobile)
- Use HTTP-only cookies for web apps (prevents XSS token theft)
- Implement refresh token rotation for long-lived sessions

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Timing attacks on login (reveals if email exists)
  - **Fix**: Use constant-time comparison and generic error messages
- **Vulnerability**: No password strength requirements
  - **Fix**: Validate password complexity:
    ```typescript
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: 'Password must be 8+ chars with uppercase, lowercase, number, and special char' 
      });
    }
    ```
- **Vulnerability**: JWT stored in localStorage (XSS vulnerable)
  - **Fix**: Use HTTP-only cookies:
    ```typescript
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    ```
- **Vulnerability**: No account lockout after failed attempts
  - **Fix**: Implement rate limiting per user/IP
- **Vulnerability**: Exposing user ID in JWT payload
  - **Fix**: This is acceptable; JWT is signed, not encrypted. Avoid sensitive data.

### 5. How to Implement Code for This Step

Create the files above, then test:

```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"SecurePass123!"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123!"}'
```

### 6. Technologies/Concepts to Master

1. **Cryptographic Hashing**: bcrypt, scrypt, argon2
2. **JWT Structure**: Header, payload, signature
3. **Authentication vs Authorization**: Who you are vs what you can do
4. **Session Management**: Stateful vs stateless
5. **Password Security**: Salting, peppering, key stretching
6. **Token-based Authentication**: Access tokens, refresh tokens

### 7. Resources to Learn Deeply

- [JWT.io](https://jwt.io/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [bcrypt Explained](https://www.youtube.com/watch?v=O6cmuiTBZVs)
- [JWT Authentication Tutorial - Web Dev Simplified](https://www.youtube.com/watch?v=mbsmsi7l3r4)
- [Password Hashing - Computerphile](https://www.youtube.com/watch?v=8ZtInClXe1Q)

---

## Step 6: Protected Resource Controllers (Notebooks & Notes)

### 1. What to Implement
Create CRUD (Create, Read, Update, Delete) controllers for notebooks and notes with user ownership validation.

### 2. What Does This Step Do?
Implements business logic for managing notebooks and notes, ensuring users can only access their own data through authorization checks.

### 3. What Does This Part of Code Do?

**src/controllers/notebookController.ts:**
```typescript
import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const createNotebook = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = req.body;
    
    if (!req.user || !req.user.id) {
       return res.status(401).json({ message: 'Not authorized' });
    }

    const notebook = await prisma.notebook.create({
      data: {
        title,
        description,
        userId: req.user.id,
      },
    });
    res.status(201).json(notebook);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotebooks = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
     }

    const notebooks = await prisma.notebook.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notebooks);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateNotebook = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Verify ownership before update
    const existing = await prisma.notebook.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Notebook not found or unauthorized' });
    }

    const notebook = await prisma.notebook.update({
      where: { id: req.params.id },
      data: req.body,
    });
    
    res.json(notebook);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteNotebook = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Verify ownership
    const existing = await prisma.notebook.findFirst({
        where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
        return res.status(404).json({ message: 'Notebook not found or unauthorized' });
    }

    await prisma.notebook.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'Notebook removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
```

**src/routes/notebookRoutes.ts:**
```typescript
import express from 'express';
import { protect } from '../middleware/authMiddleware';
import {
  createNotebook,
  getNotebooks,
  updateNotebook,
  deleteNotebook,
} from '../controllers/notebookController';

const router = express.Router();

router.post('/', protect, createNotebook);
router.get('/', protect, getNotebooks);
router.put('/:id', protect, updateNotebook);
router.delete('/:id', protect, deleteNotebook);

export default router;
```

**Code Breakdown:**
- `protect` middleware: Runs before controller, validates JWT
- `req.user.id`: User ID extracted from JWT by middleware
- Ownership verification: Prevents users from accessing others' data
- `findFirst()` with `userId`: Ensures resource belongs to authenticated user
- `orderBy: { createdAt: 'desc' }`: Returns newest notebooks first

### 4. Best Practices & Security Considerations

**Best Practices:**
- Always verify ownership before update/delete operations
- Use `findFirst()` with composite conditions instead of `findUnique()` then checking ownership
- Return generic error messages (don't reveal if resource exists)
- Validate input data (use libraries like `joi` or `zod`)
- Use transactions for operations affecting multiple tables

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Insecure Direct Object Reference (IDOR)
  - **Fix**: Always check `userId` in WHERE clause:
    ```typescript
    // VULNERABLE
    await prisma.notebook.findUnique({ where: { id: req.params.id } });
    
    // SECURE
    await prisma.notebook.findFirst({ 
      where: { id: req.params.id, userId: req.user.id } 
    });
    ```
- **Vulnerability**: Mass assignment (updating unintended fields)
  - **Fix**: Whitelist allowed fields:
    ```typescript
    const { title, description } = req.body;
    await prisma.notebook.update({
      where: { id: req.params.id },
      data: { title, description } // Only update allowed fields
    });
    ```
- **Vulnerability**: No input validation
  - **Fix**: Use validation library:
    ```typescript
    import { z } from 'zod';
    
    const notebookSchema = z.object({
      title: z.string().min(1).max(100),
      description: z.string().max(500).optional(),
    });
    
    const validated = notebookSchema.parse(req.body);
    ```
- **Vulnerability**: SQL injection (Prisma prevents this automatically)
  - **Note**: Prisma uses parameterized queries; no action needed

### 5. How to Implement Code for This Step

Create the files above, then test with authentication:

```bash
# Get token from login response
TOKEN="your-jwt-token-here"

# Create notebook
curl -X POST http://localhost:5000/api/notebooks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My First Notebook","description":"Learning Node.js"}'

# Get all notebooks
curl -X GET http://localhost:5000/api/notebooks \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Technologies/Concepts to Master

1. **RESTful API Design**: Resource naming, HTTP methods
2. **Authorization**: Role-based access control (RBAC)
3. **IDOR Prevention**: Ownership validation patterns
4. **Input Validation**: Schema validation, sanitization
5. **Database Queries**: Filtering, sorting, pagination
6. **Error Handling**: Proper HTTP status codes

### 7. Resources to Learn Deeply

- [REST API Tutorial](https://restfulapi.net/)
- [OWASP IDOR Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
- [Zod Validation Library](https://zod.dev/)
- [Prisma CRUD Operations](https://www.prisma.io/docs/concepts/components/prisma-client/crud)
- [HTTP Status Codes - MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

---

## Step 7: Advanced Features - Spaced Repetition System

### 1. What to Implement
Implement spaced repetition logic for resources to help users remember information through scheduled reviews.

### 2. What Does This Step Do?
Calculates optimal review intervals based on the forgetting curve, increasing intervals after successful reviews to maximize long-term retention.

### 3. What Does This Part of Code Do?

**src/controllers/resourceController.ts:**
```typescript
import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// Spaced repetition intervals (in days)
const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60, 120];

const calculateNextReviewDate = (revisionCount: number): Date => {
  const daysToAdd = REVIEW_INTERVALS[Math.min(revisionCount, REVIEW_INTERVALS.length - 1)];
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysToAdd);
  return nextDate;
};

export const markAsRevised = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const resource = await prisma.resource.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const updatedResource = await prisma.resource.update({
      where: { id: req.params.id },
      data: {
        isRevised: true,
        revisionCount: resource.revisionCount + 1,
        lastRevisedAt: new Date(),
        nextRevisionDate: calculateNextReviewDate(resource.revisionCount + 1),
      },
    });

    res.json(updatedResource);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getDueResources = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const dueResources = await prisma.resource.findMany({
      where: {
        userId: req.user.id,
        nextRevisionDate: {
          lte: new Date(), // Less than or equal to today
        },
      },
      orderBy: { nextRevisionDate: 'asc' },
    });

    res.json(dueResources);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
```

**Code Breakdown:**
- `REVIEW_INTERVALS`: Array of increasing day intervals (1, 3, 7, 14...)
- `calculateNextReviewDate()`: Determines next review based on revision count
- `revisionCount + 1`: Increments counter each time user reviews
- `lte: new Date()`: Finds resources due today or earlier
- Progressive intervals: Implements spaced repetition algorithm

### 4. Best Practices & Security Considerations

**Best Practices:**
- Use scientifically-backed intervals (based on Ebbinghaus forgetting curve)
- Allow users to customize intervals (user preferences)
- Track review history for analytics
- Implement "forgot" option to reset interval
- Consider SuperMemo SM-2 algorithm for adaptive intervals

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Date manipulation attacks
  - **Fix**: Server-side date generation (never trust client dates)
- **Vulnerability**: Bulk marking without rate limiting
  - **Fix**: Apply rate limiting to revision endpoints

**Algorithm Improvements:**
```typescript
// SM-2 Algorithm (more sophisticated)
const calculateSM2Interval = (
  previousInterval: number,
  previousEaseFactor: number,
  quality: number // 0-5 rating of recall difficulty
): { interval: number; easeFactor: number } => {
  const newEaseFactor = Math.max(
    1.3,
    previousEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );
  
  let newInterval: number;
  if (quality < 3) {
    newInterval = 1; // Reset if failed
  } else {
    newInterval = previousInterval * newEaseFactor;
  }
  
  return { interval: newInterval, easeFactor: newEaseFactor };
};
```

### 5. How to Implement Code for This Step

Add routes and test:

```bash
# Mark resource as revised
curl -X PUT http://localhost:5000/api/resources/:id/revise \
  -H "Authorization: Bearer $TOKEN"

# Get due resources
curl -X GET http://localhost:5000/api/resources/due \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Technologies/Concepts to Master

1. **Spaced Repetition Algorithms**: SM-2, Leitner system, Anki algorithm
2. **Date/Time Manipulation**: Timezone handling, date arithmetic
3. **Learning Science**: Forgetting curve, active recall
4. **Algorithm Design**: Adaptive systems, feedback loops
5. **Data Analytics**: Tracking learning metrics

### 7. Resources to Learn Deeply

- [SuperMemo SM-2 Algorithm](https://www.supermemo.com/en/archives1990-2015/english/ol/sm2)
- [Spaced Repetition - Gwern](https://gwern.net/spaced-repetition)
- [Anki Manual](https://docs.ankiweb.net/background.html)
- [JavaScript Date Handling - MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

---

## Step 8: Error Handling & Logging

### 1. What to Implement
Centralized error handling middleware and structured logging for debugging and monitoring.

### 2. What Does This Step Do?
Catches all errors in one place, formats consistent error responses, and logs errors for debugging while hiding sensitive details from clients.

### 3. What Does This Part of Code Do?

**src/middleware/errorHandler.ts:**
```typescript
import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err.stack);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
  });
};

export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};
```

**Update src/app.ts:**
```typescript
import { errorHandler, notFound } from './middleware/errorHandler';

// ... existing middleware and routes ...

// Error handling (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
```

**Production Logging with Winston:**
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

export default logger;
```

### 4. Best Practices & Security Considerations

**Best Practices:**
- Place error handler last in middleware chain
- Log errors to external services (Sentry, LogRocket)
- Use structured logging (JSON format for parsing)
- Implement log rotation to prevent disk overflow
- Different log levels: error, warn, info, debug

**Security Vulnerabilities & Fixes:**
- **Vulnerability**: Exposing stack traces in production
  - **Fix**: Conditional stack trace (shown above)
- **Vulnerability**: Logging sensitive data (passwords, tokens)
  - **Fix**: Sanitize logs:
    ```typescript
    const sanitize = (obj: any) => {
      const sanitized = { ...obj };
      delete sanitized.password;
      delete sanitized.token;
      return sanitized;
    };
    logger.info('User login', sanitize(req.body));
    ```
- **Vulnerability**: Unhandled promise rejections crash server
  - **Fix**: Global handlers:
    ```typescript
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection:', reason);
    });
    ```

### 5. How to Implement Code for This Step

```bash
# Install Winston
npm install winston

# Test error handling
curl http://localhost:5000/api/nonexistent
```

### 6. Technologies/Concepts to Master

1. **Error Handling Patterns**: Try-catch, error boundaries
2. **Logging Levels**: Debug, info, warn, error, fatal
3. **Monitoring Tools**: Sentry, DataDog, New Relic
4. **Debugging Techniques**: Stack traces, breakpoints
5. **Production Debugging**: Log aggregation, distributed tracing

### 7. Resources to Learn Deeply

- [Winston Documentation](https://github.com/winstonjs/winston)
- [Error Handling in Node.js](https://nodejs.org/en/docs/guides/error-handling/)
- [Sentry for Node.js](https://docs.sentry.io/platforms/node/)

---

## Step 9: Testing Strategy

### 1. What to Implement
Unit tests for controllers, integration tests for API endpoints, and database tests using Jest and Supertest.

### 2. What Does This Step Do?
Automates verification that code works correctly, prevents regressions, and documents expected behavior through test cases.

### 3. What Does This Part of Code Do?

**jest.config.js:**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: ['src/**/*.ts'],
};
```

**src/tests/auth.test.ts:**
```typescript
import request from 'supertest';
import app from '../app';
import prisma from '../config/prisma';

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({});
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'SecurePass123!',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.username).toBe('testuser');
    });

    it('should reject duplicate username', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'another@example.com',
          password: 'SecurePass123!',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('already exists');
    });
  });
});
```

### 4. Best Practices & Security Considerations

**Best Practices:**
- Use separate test database
- Clean up test data after each test
- Test both success and failure cases
- Aim for 80%+ code coverage
- Use factories for test data generation

**Security Testing:**
```typescript
describe('Security Tests', () => {
  it('should prevent SQL injection', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: "admin' OR '1'='1",
        password: 'anything',
      });
    expect(res.status).toBe(401);
  });
});
```

### 5. How to Implement Code for This Step

```bash
npm install -D jest ts-jest @types/jest supertest @types/supertest
npm test
npm test -- --coverage
```

### 6. Technologies/Concepts to Master

1. **Testing Pyramid**: Unit, integration, E2E tests
2. **Test-Driven Development (TDD)**
3. **Mocking**: Isolating units under test
4. **Code Coverage**: Measuring test completeness
5. **CI/CD**: Automated testing in pipelines

### 7. Resources to Learn Deeply

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Node.js - Fireship](https://www.youtube.com/watch?v=FgnxcUQ5vho)

---

## Step 10: Deployment & Production Readiness

### 1. What to Implement
Prepare application for production deployment with environment configs, process management, and database migrations.

### 2. What Does This Step Do?
Ensures application runs reliably in production with proper error recovery, performance optimization, and security hardening.

### 3. What Does This Part of Code Do?

**Production Environment Variables:**
```env
NODE_ENV=production
PORT=5000
DATABASE_URL="postgresql://user:pass@prod-db.example.com:5432/notefy"
JWT_SECRET="<256-bit-random-string>"
ALLOWED_ORIGINS="https://notefy.com,https://www.notefy.com"
```

**Process Management with PM2:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'notefy-api',
    script: './dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: {
      NODE_ENV: 'production',
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
  }],
};
```

**Health Check Endpoint:**
```typescript
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'healthy', timestamp: new Date() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});
```

### 4. Best Practices & Security Considerations

**Best Practices:**
- Use process manager (PM2, systemd)
- Enable clustering for multi-core utilization
- Implement health checks
- Use reverse proxy (Nginx) for SSL
- Enable compression middleware

**Security Hardening:**
```typescript
if (process.env.NODE_ENV === 'production') {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
    },
  }));
  
  app.set('trust proxy', 1);
}
```

### 5. How to Implement Code for This Step

```bash
npm install -g pm2
npm run build
pm2 start ecosystem.config.js --env production
pm2 monit
pm2 startup
pm2 save
```

**Nginx Config:**
```nginx
server {
    listen 80;
    server_name api.notefy.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 6. Technologies/Concepts to Master

1. **Process Management**: PM2, systemd, Docker
2. **Reverse Proxies**: Nginx, Apache
3. **SSL/TLS**: Let's Encrypt
4. **Load Balancing**
5. **Monitoring**: Prometheus, Grafana
6. **CI/CD**: GitHub Actions
7. **Containerization**: Docker, Kubernetes

### 7. Resources to Learn Deeply

- [PM2 Documentation](https://pm2.keymetrics.io/)
- [Nginx Guide](http://nginx.org/en/docs/beginners_guide.html)
- [Node.js Production Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Docker for Node.js](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [Let's Encrypt](https://letsencrypt.org/getting-started/)

---

## Complete Architecture Checklist

### Development Phase
- [x] Project initialization with TypeScript
- [x] Database schema design with Prisma
- [x] Environment configuration
- [x] Express server with security middleware
- [x] JWT authentication system
- [x] Protected CRUD controllers
- [x] Spaced repetition algorithm
- [x] Error handling & logging
- [x] Unit & integration tests

### Production Phase
- [ ] Environment-specific configurations
- [ ] Database migration strategy
- [ ] Process management setup
- [ ] Reverse proxy configuration
- [ ] SSL certificate installation
- [ ] Monitoring & alerting
- [ ] Backup & disaster recovery
- [ ] Performance optimization
- [ ] Security audit
- [ ] Documentation

---

## Key Security Principles Summary

1. **Never trust user input** - Validate and sanitize everything
2. **Use parameterized queries** - Prevent SQL injection
3. **Hash passwords** - Use bcrypt with 10+ rounds
4. **Secure tokens** - Strong JWT secrets, short expiration
5. **Verify ownership** - Always check `userId` in queries
6. **Rate limiting** - Prevent brute-force attacks
7. **Security headers** - Use Helmet middleware
8. **HTTPS only** - Encrypt data in transit
9. **Least privilege** - Minimal database permissions
10. **Keep dependencies updated** - Regular `npm audit`

---

## Performance Optimization Techniques

1. **Database Indexing**: Index foreign keys and frequently queried fields
2. **Connection Pooling**: Reuse database connections
3. **Caching**: Redis for session storage
4. **Pagination**: Limit query results
5. **Compression**: Gzip responses
6. **CDN**: Serve static assets from edge
7. **Clustering**: Use all CPU cores
8. **Query Optimization**: Select only needed fields
9. **Async Operations**: Non-blocking I/O
10. **Load Balancing**: Distribute traffic

---

## Recommended Learning Path

### Beginner (0-6 months)
1. JavaScript fundamentals
2. Node.js basics
3. Express.js framework
4. SQL & database design
5. REST API principles

### Intermediate (6-12 months)
1. TypeScript
2. ORMs (Prisma, TypeORM)
3. Authentication & authorization
4. Testing (Jest, Supertest)
5. Git & version control

### Advanced (12-24 months)
1. System design
2. Microservices architecture
3. DevOps & CI/CD
4. Performance optimization
5. Security best practices
6. Cloud platforms (AWS, GCP, Azure)

---

## Next Steps for Mastery

1. **Build variations**: Recreate with different stacks (NestJS, Fastify, GraphQL)
2. **Add features**: Real-time updates (WebSockets), file uploads (S3)
3. **Microservices**: Split into separate services
4. **Advanced auth**: OAuth2, 2FA, passwordless
5. **Observability**: Distributed tracing, APM
6. **Scalability**: Horizontal scaling, sharding
7. **DevOps**: Kubernetes deployment
8. **Mobile**: Build React Native frontend
9. **AI Integration**: AI-powered summarization
10. **Open source**: Contribute to projects

---

## Conclusion

This architecture represents a production-ready, secure, and scalable backend system. By following these steps and mastering the concepts, you'll be able to build similar systems independently. Remember: **the best way to learn is by building**.

Happy coding! 🚀
