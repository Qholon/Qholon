# Development Setup

## Quick Start

### Option 1: Frontend Only (Recommended for Frontend Work)
```bash
npm run dev
```
- Runs Vite on http://localhost:5173
- Uses mock data or connects to existing backend on port 4000

### Option 2: Full Stack (Frontend + Backend)
**Terminal 1** (Frontend):
```bash
npm run dev
```

**Terminal 2** (Backend):
```bash
npm run dev:backend
```

Or run both in parallel:
```bash
npm run dev:all
```

---

## NPM Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Frontend only (Vite dev server) |
| `npm run dev:backend` | Backend only (NestJS watch mode) |
| `npm run dev:all` | Both frontend + backend in parallel |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Check TypeScript types |

---

## Backend Commands

To run backend commands, use:
```bash
npm --prefix server run <script>
```

### Backend Scripts
```bash
npm --prefix server run start:dev      # Start with watch mode
npm --prefix server run build          # Build TypeScript
npm --prefix server run lint           # Lint code
npm --prefix server run test           # Run tests
```

---

## Environment Setup

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:4000/api
VITE_ENV=development
```

### Backend (server/.env)
```
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/mattible
JWT_SECRET=your-secret-key
```

---

## Troubleshooting

**Q: "Cannot find module"**
- Make sure you're in the root directory: `c:\Users\Galatic\mattible>`
- Run: `npm install` and `npm --prefix server install`

**Q: Port 5173 already in use**
- Change frontend port: `npm run dev -- --port 3000`

**Q: Port 4000 already in use**
- Change backend port in `server/.env`: `PORT=4001`

**Q: Module not found errors**
- Clear node_modules and reinstall:
  ```bash
  rm -r node_modules
  npm install
  npm --prefix server install
  ```

---

## Project Structure

```
mattible/
├── src/                    # React frontend
│   ├── main.tsx           # Entry point
│   ├── App.tsx            # Root component
│   ├── pages/             # Page components (11 pages)
│   ├── components/        # Reusable components
│   ├── lib/               # Utilities (auth, api, sanitization)
│   └── hooks/             # Custom hooks
├── server/                # NestJS backend
│   ├── src/
│   │   ├── main.ts        # NestJS bootstrap
│   │   ├── app.module.ts  # Root module
│   │   └── modules/       # Feature modules
│   ├── package.json
│   └── tsconfig.json
├── package.json           # Root npm scripts
└── vite.config.ts         # Vite configuration
```

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   npm --prefix server install
   ```

2. **Start development:**
   ```bash
   # Frontend only
   npm run dev
   
   # Or full stack (two terminals)
   npm run dev          # Terminal 1
   npm run dev:backend  # Terminal 2
   ```

3. **Visit the app:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000/api

---

## Next Steps

- Review FINAL_SUMMARY.md for security setup
- Complete PRODUCTION_TODO.md for production readiness
- Check DEPLOYMENT.md for deployment instructions
