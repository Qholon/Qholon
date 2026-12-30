#!/bin/bash
set -e

echo "🔒 Installing Security Components..."

# Backend dependencies
cd server
npm install express-session connect-redis
npm install --save-dev @types/express-session

# Frontend dependencies  
cd ../
npm install @hookform/resolvers react-hook-form
npm install zod

echo ""
echo "✅ Security dependencies installed!"
echo ""
echo "Next steps:"
echo "1. Update server/src/app.module.ts to register middleware"
echo "2. Update server/src/modules/auth/strategies/jwt.strategy.ts for cookie support"
echo "3. Create .env.local file for frontend configuration"
echo "4. Run tests: npm test"
echo "5. Review PRODUCTION_TODO.md for complete checklist"
