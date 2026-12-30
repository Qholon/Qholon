# Mattible ERP/CRM - Setup Guide

## Complete Setup Instructions

### 1. Prerequisites Installation

#### macOS
```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install required tools
brew install node@18
brew install postgresql@15
brew install redis
```

#### Windows (PowerShell)
```powershell
# Using Chocolatey (recommended)
choco install nodejs postgresql15 redis-64

# Or use WSL2 with Ubuntu
# Follow Linux instructions below
```

#### Linux (Ubuntu/Debian)
```bash
# Update package manager
sudo apt update && sudo apt upgrade

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install Redis
sudo apt install redis-server

# Start services
sudo systemctl start postgresql
sudo systemctl start redis-server
```

### 2. Clone Repository & Install Dependencies

```bash
# Clone the project
git clone <your-repo-url>
cd mattible

# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install frontend dependencies (already done at root, but verify)
npm install
```

### 3. Database Setup

#### Create Database User (if not using default postgres user)
```sql
-- Connect to PostgreSQL as superuser
psql -U postgres

-- Create new user
CREATE USER mattible_user WITH PASSWORD 'your_secure_password';
ALTER ROLE mattible_user WITH CREATEDB;
```

#### Create Database
```bash
# Using psql
psql -U postgres -c "CREATE DATABASE erp_crm_db OWNER mattible_user;"

# Or manually in psql
psql -U postgres
CREATE DATABASE erp_crm_db OWNER mattible_user;
\q
```

#### Load Schema
```bash
# Import the schema file
psql -U mattible_user -d erp_crm_db -f server/database/schema.sql
```

### 4. Environment Configuration

#### Create .env files

**Root directory `.env`:**
```bash
cd mattible
cat > .env << 'EOF'
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=Mattible
EOF
```

**Server directory `.env`:**
```bash
cd mattible/server
cat > .env << 'EOF'
# Database
NODE_ENV=development
DATABASE_URL=postgresql://mattible_user:your_secure_password@localhost:5432/erp_crm_db

# Server
PORT=4000
API_BASE_URL=http://localhost:4000

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_in_production_12345
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d

# Frontend
FRONTEND_URL=http://localhost:5173

# Redis
REDIS_URL=redis://localhost:6379

# AI/ML (optional, add when needed)
OPENAI_API_KEY=sk_your_openai_key

# Logging
LOG_LEVEL=debug
EOF
```

### 5. Start Services

#### Terminal 1 - PostgreSQL (if not running as service)
```bash
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows
# Should be running automatically
```

#### Terminal 2 - Redis (if not running as service)
```bash
# macOS
brew services start redis

# Linux
sudo systemctl start redis-server

# Windows
# Run redis-server.exe or use WSL2
```

#### Terminal 3 - Backend Server
```bash
cd mattible/server
npm run start:dev
```

You should see:
```
🚀 Mattible API Server running on http://localhost:4000
📚 Swagger UI available at http://localhost:4000/api
```

#### Terminal 4 - Frontend Development Server
```bash
cd mattible
npm run dev
```

You should see:
```
  VITE v5.0.0  ready in XXX ms
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **API Documentation**: http://localhost:4000/api
- **API Swagger UI**: http://localhost:4000/api#/

### 7. First-Time Setup - Create Account

1. Go to http://localhost:5173
2. Sign up with:
   - Organization Name: "My Company"
   - Organization Slug: "my-company"
   - Email: "admin@mycompany.com"
   - Password: "SecurePassword123!"
   - First Name: "Admin"
   - Last Name: "User"

3. You'll be logged in automatically as SUPER_ADMIN

### 8. Test Contacts API

Once logged in, you'll receive an access token. Test the Contacts API:

```bash
# Get all contacts
curl -X GET http://localhost:4000/api/contacts \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Create a contact
curl -X POST http://localhost:4000/api/contacts \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "COMPANY",
    "name": "Acme Corporation",
    "email": "info@acme.com",
    "phone": "+1-555-0100",
    "industry": "Manufacturing",
    "companyType": "Customer"
  }'

# Get specific contact
curl -X GET http://localhost:4000/api/contacts/{contactId} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Update contact
curl -X PUT http://localhost:4000/api/contacts/{contactId} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corp",
    "industry": "Manufacturing & Distribution"
  }'

# Delete contact
curl -X DELETE http://localhost:4000/api/contacts/{contactId} \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 9. Docker Setup (Optional)

```bash
# Build Docker image
docker build -t mattible-server:latest ./server

# Run with Docker Compose
cd mattible
docker-compose up -d
```

### 10. Troubleshooting

#### Backend won't start
```bash
# Check if port 4000 is in use
lsof -i :4000  # macOS/Linux
netstat -ano | findstr :4000  # Windows

# Kill process on port 4000
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

#### Database connection error
```bash
# Test PostgreSQL connection
psql -U mattible_user -d erp_crm_db -c "SELECT 1;"

# Check connection string in .env
DATABASE_URL=postgresql://user:password@host:port/database
```

#### Redis connection error
```bash
# Test Redis connection
redis-cli ping
# Should return: PONG

# Check Redis is running
redis-cli info
```

#### Frontend can't reach API
```bash
# Check CORS in backend is configured correctly
# Verify FRONTEND_URL in .env matches frontend URL
# Check proxy in vite.config.ts
```

### 11. Development Workflow

```bash
# Run type checking
npm run typecheck

# Run linting
npm run lint

# Run tests
npm run test

# Build for production
npm run build

# Preview production build
npm run preview
```

### 12. Next Steps

1. **Explore Swagger Docs**: http://localhost:4000/api
2. **Build UI Components**: Check `src/components/` for Shadcn/UI setup
3. **Add More Modules**: Follow the Contacts module pattern
4. **Setup Authentication UI**: Create login/register pages
5. **Configure Integrations**: Add payment, email, etc.

## Support

For issues or questions:
- Check logs in terminal
- Review .env configuration
- Test API endpoints with Swagger UI
- Check database with: `psql -U mattible_user -d erp_crm_db`

## Database Backup

```bash
# Backup database
pg_dump -U mattible_user erp_crm_db > backup.sql

# Restore database
psql -U mattible_user -d erp_crm_db < backup.sql
```

## Reset Database

```bash
# Drop and recreate database
dropdb -U postgres erp_crm_db
createdb -U postgres erp_crm_db -O mattible_user
psql -U mattible_user -d erp_crm_db -f server/database/schema.sql
```

Good luck! 🚀
