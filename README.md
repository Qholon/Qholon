# Mattible - AI-Integrated ERP/CRM System for Dress Manufacturing

A comprehensive, modular, and AI-powered Enterprise Resource Planning (ERP) and Customer Relationship Management (CRM) system built for small to mid-market dress manufacturing businesses.

## 🎯 Features

### Core Modules
- **Contacts Management** - Companies, people, relationships, and address management
- **Lead Tracking** - Lead capture, qualification, and conversion with source tracking
- **Sales Pipeline** - Opportunity management with configurable stages and probability forecasting
- **Product Catalog** - SKUs, variants (colors, sizes, materials), pricing tiers
- **Inventory Management** - Real-time stock tracking, warehouse locations, FIFO/LIFO support
- **Purchase Orders** - Supplier management, PO creation, goods receipt notes (GRN)
- **Sales Orders & Quotes** - Quote generation, order conversion, fulfillment tracking
- **Invoicing & Payments** - Invoice generation, payment reconciliation, AR aging
- **User Management & RBAC** - 9 built-in roles with fine-grained permissions
- **Reporting & Dashboards** - Real-time KPI dashboards, custom reports, scheduled exports

### AI/ML Features (Phase 3)
- **Demand Forecasting** - Time-series analysis to predict product demand
- **Predictive Analytics** - At-risk order detection and opportunity scoring
- **Anomaly Detection** - Real-time detection of unusual transactions or delays
- **Contract Analysis (RAG)** - AI-powered extraction of contract terms, deadlines, obligations
- **Automated Reports** - Weekly production, supplier performance, and cash flow reports
- **Intelligent Scheduling** - Optimal production and inventory scheduling

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Nest.js (TypeScript)
- **Database**: PostgreSQL 13+
- **Cache/Queue**: Redis
- **Message Queue**: Bull/BullMQ
- **API Docs**: Swagger/OpenAPI
- **AI/ML**: OpenAI, LangChain

### Frontend
- **Framework**: React 19+
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **State Management**: TanStack Query (React Query)
- **Build Tool**: Vite

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 13.0 or higher
- Redis 6.0 or higher
- npm or yarn

## 🚀 Quick Start

### 1. Install Backend Dependencies

```bash
cd server
npm install
```

### 2. Install Frontend Dependencies

```bash
cd ..
npm install
```

### 3. Setup Environment Variables

**Server `.env`:**
```
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/erp_crm_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRATION=7d
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:5173
```

### 4. Database Setup

```bash
createdb erp_crm_db
cd server
npm run db:migrate
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 6. Access Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- API Docs: http://localhost:4000/api

## 📁 Project Structure

```
mattible/
├── src/                      # Frontend (React)
│   ├── components/          # Reusable UI components
│   ├── modules/             # Feature modules
│   ├── pages/               # Page components
│   ├── services/            # API services
│   ├── hooks/               # Custom hooks
│   ├── store/               # State management
│   └── types/               # TypeScript types
├── server/                  # Backend (Nest.js)
│   ├── src/
│   │   ├── modules/         # Feature modules
│   │   ├── common/          # Shared utilities
│   │   └── main.ts
│   └── database/
│       └── schema.sql
└── package.json
```

## 🔐 Security

- JWT authentication with refresh tokens
- 9 RBAC roles with granular permissions
- 2FA support (TOTP)
- Complete audit trail logging
- Password hashing with bcrypt
- SQL injection prevention
- CORS protection
- Rate limiting

## 🎯 Built-in Roles

1. Super Admin
2. Finance Admin
3. Sales Manager
4. Sales Rep
5. Support Agent
6. Warehouse Manager
7. Purchaser
8. Accountant
9. Read-Only Auditor

## 📊 Key Workflows

1. **Sales**: Lead → Opportunity → Quote → Order → Invoice → Payment
2. **Procurement**: PO Creation → GRN → Supplier Invoice → AP Payment
3. **Inventory**: Receipt → Stock Update → Reservation → Picking → Packing → Shipping
4. **Accounting**: Transaction Recording → Period Close → Financial Statements

## 🤝 Contributing

Contributions welcome! Please fork and submit pull requests.

## 📄 License

MIT License - see LICENSE file for details

---

**Built for dress manufacturers worldwide** 🚀

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
