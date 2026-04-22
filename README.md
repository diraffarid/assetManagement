# Asset Management System

Production-ready Asset Management System with multi-tenant and multi-company support. Built with NestJS backend and Next.js frontend.

## 🚀 Features

- ✅ **Multi-Tenant & Multi-Company**: Full isolation and access control
- ✅ **Asset CRUD Operations**: Create, read, update, delete (with soft delete)
- ✅ **QR Code Generation**: Auto-generate QR codes for asset tracking
- ✅ **Media Upload**: Support for images and documents
- ✅ **Asset Categories**: Manage asset categories with useful life tracking
- ✅ **Advanced Filtering**: Search by code/name, filter by status/category
- ✅ **Audit Logging**: Track asset lifecycle changes
- ✅ **RESTful API**: Clean, documented API endpoints
- ✅ **Type-Safe**: Full TypeScript support on both frontend and backend
- ✅ **React Query Integration**: Efficient data fetching and caching

## 📦 Project Structure

```
assetManagement/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── asset/
│   │   │   │   ├── controllers/
│   │   │   │   ├── services/
│   │   │   │   ├── repositories/
│   │   │   │   ├── dto/
│   │   │   │   ├── entities/
│   │   │   │   └── asset.module.ts
│   │   ├── common/
│   │   │   ├── middleware/
│   │   │   ├── decorators/
│   │   │   └── utils/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── database/
│   │   └── migrations/
│   ├── package.json
│   ├── tsconfig.json
│   └── ormconfig.ts
│
└── frontend/                   # Next.js Frontend
    ├── src/
    │   ├── pages/
    │   │   ├── assets/
    │   │   ├── _app.tsx
    │   │   └── index.tsx
    │   ├── components/
    │   ├── services/
    │   ├── hooks/
    │   ├── types/
    │   └── styles/
    ├── package.json
    ├── tsconfig.json
    └── next.config.ts
```

## 🛠 Tech Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeORM** - ORM for database operations
- **PostgreSQL** - Relational database
- **QRCode** - QR code generation
- **JWT** - Authentication
- **Class Validator** - Input validation

### Frontend
- **Next.js 14** - React framework with SSR
- **React Query (TanStack)** - Data fetching & caching
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **React Hook Form** - Form management
- **Axios** - HTTP client

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18.x
- PostgreSQL ≥ 13.x
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure database connection
# Edit .env with your PostgreSQL credentials

# Run migrations (if using TypeORM CLI)
npm run migration:run

# Start development server
npm run dev

# Or build for production
npm run build
npm run prod
```

**Backend runs on**: http://localhost:3001

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure API endpoints
# Edit .env with your API URL and tenant/company IDs

# Start development server
npm run dev

# Or build for production
npm run build
npm start
```

**Frontend runs on**: http://localhost:3000

## 📚 API Documentation

### Base URL
```
http://localhost:3001/api/v1
```

### Required Headers
```
x-tenant-id: {tenant_uuid}
x-company-id: {company_uuid}
```

### Asset Endpoints

#### Create Asset
```
POST /assets
Body: {
  "asset_name": "Laptop Dell",
  "category_id": "uuid",
  "location_id": "uuid",
  "status": "ACTIVE"
}
```

#### List Assets
```
GET /assets?page=1&limit=20&category_id=&status=&search=
```

#### Get Asset Detail
```
GET /assets/{id}
```

#### Update Asset
```
PUT /assets/{id}
Body: { ...updated fields }
```

#### Delete Asset (Soft Delete)
```
DELETE /assets/{id}
```

#### Generate QR Code
```
POST /assets/{id}/qr
```

#### Upload Media
```
POST /assets/{id}/media
Content-Type: multipart/form-data
file: <binary_file>
type: IMAGE | DOCUMENT
```

#### Get Asset Media
```
GET /assets/{id}/media
```

### Category Endpoints

#### List Categories
```
GET /categories
```

#### Create Category
```
POST /categories
Body: {
  "name": "Laptop",
  "description": "...",
  "useful_life": 36,
  "code": "LAP"
}
```

#### Update Category
```
PUT /categories/{id}
```

#### Delete Category
```
DELETE /categories/{id}
```

## 🔐 Security Features

- **Multi-Tenant Isolation**: Automatic tenant/company filtering via middleware
- **Soft Deletes**: Assets marked as deleted but kept in database
- **Input Validation**: Class validator on all DTOs
- **CORS**: Configurable CORS headers
- **Error Handling**: Comprehensive error handling with meaningful messages
- **File Upload Validation**: Size and type validation

## 📋 Data Models

### Asset
```typescript
{
  id: uuid,
  tenant_id: uuid,
  company_id: uuid,
  asset_code: string (unique per tenant),
  asset_name: string,
  category_id: uuid,
  location_id: uuid,
  status: ACTIVE | INACTIVE | MAINTENANCE | RETIRED,
  parent_asset_id: uuid (optional),
  metadata: json,
  created_at: timestamp,
  updated_at: timestamp,
  deleted_at: timestamp (null if not deleted)
}
```

### Asset Category
```typescript
{
  id: uuid,
  tenant_id: uuid,
  name: string,
  description: string,
  useful_life: number (months),
  code: string,
  attributes: json,
  created_at: timestamp,
  updated_at: timestamp
}
```

### Asset Tag (QR Code)
```typescript
{
  id: uuid,
  asset_id: uuid,
  qr_code: string (unique),
  tag_number: string,
  assigned_at: timestamp,
  assigned_by: string,
  created_at: timestamp,
  updated_at: timestamp
}
```

### Asset Media
```typescript
{
  id: uuid,
  asset_id: uuid,
  file_url: string,
  file_name: string,
  type: IMAGE | DOCUMENT,
  file_size: number (bytes),
  mime_type: string,
  uploaded_by: string,
  created_at: timestamp,
  updated_at: timestamp
}
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm run test            # Run all tests
npm run test:watch     # Run in watch mode
npm run test:cov       # Generate coverage report
```

### Frontend Tests
```bash
cd frontend
npm run test           # Run all tests
npm run test:watch    # Run in watch mode
```

## 📦 Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=asset_management
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d
PORT=3001
NODE_ENV=development
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
QR_CODE_SIZE=200
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_TENANT_ID=your-tenant-id
NEXT_PUBLIC_COMPANY_ID=your-company-id
```

## 🚀 Deployment

### Docker Setup (Optional)

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["node", "dist/main"]
```

### Database Migrations

```bash
# Generate migration
npm run migration:generate

# Run migrations
npm run migration:run

# Revert migration
npm run migration:revert
```

## 📝 Development Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/asset-feature
   ```

2. **Make Changes**
   - Update entities if needed
   - Create/update DTOs
   - Implement services
   - Update controllers
   - Update frontend components/hooks

3. **Run Tests**
   ```bash
   npm run test
   ```

4. **Commit Changes**
   ```bash
   git commit -m "feat: add asset feature"
   ```

5. **Push & Create PR**
   ```bash
   git push origin feature/asset-feature
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## 📄 License

ISC License - See LICENSE file

## 📞 Support

For issues and questions, please create an issue in the repository.

---

**Made with ❤️ for efficient asset management**
