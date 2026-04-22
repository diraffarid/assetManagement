# Asset Management Backend

NestJS-based REST API for Asset Management System with multi-tenant support.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

## 📁 Directory Structure

```
src/
├── modules/
│   └── asset/
│       ├── controllers/          # API endpoints
│       │   └── asset.controller.ts
│       ├── services/             # Business logic
│       │   ├── asset.service.ts
│       │   ├── asset-category.service.ts
│       │   └── qrcode.service.ts
│       ├── repositories/         # Data access
│       │   ├── asset.repository.ts
│       │   ├── asset-category.repository.ts
│       │   ├── asset-tag.repository.ts
│       │   └── asset-media.repository.ts
│       ├── dto/                  # Data Transfer Objects
│       │   ├── create-asset.dto.ts
│       │   ├── update-asset.dto.ts
│       │   ├── query-asset.dto.ts
│       │   ├── generate-qr.dto.ts
│       │   └── upload-media.dto.ts
│       ├── entities/             # TypeORM entities
│       │   ├── asset.entity.ts
│       │   ├── asset-category.entity.ts
│       │   ├── asset-tag.entity.ts
│       │   └── asset-media.entity.ts
│       └── asset.module.ts       # Module definition
├── common/
│   ├── middleware/               # Custom middleware
│   │   └── tenant.middleware.ts
│   ├── decorators/               # Custom decorators
│   │   └── index.ts
│   └── utils/                    # Utility functions
├── app.module.ts                 # Root module
└── main.ts                       # Application entry point
```

## 🔧 API Endpoints

### Assets

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/assets` | List all assets with filters |
| GET | `/assets/:id` | Get asset details |
| POST | `/assets` | Create new asset |
| PUT | `/assets/:id` | Update asset |
| DELETE | `/assets/:id` | Delete asset (soft delete) |
| POST | `/assets/:id/qr` | Generate QR code |
| GET | `/assets/:id/qr` | Get QR code |
| POST | `/assets/:id/media` | Upload media file |
| GET | `/assets/:id/media` | Get asset media |
| DELETE | `/assets/:id/media/:mediaId` | Delete media |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List all categories |
| GET | `/categories/:id` | Get category details |
| POST | `/categories` | Create new category |
| PUT | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |

## 📋 Request/Response Examples

### Create Asset
**Request:**
```json
POST /api/v1/assets
Headers: {
  "x-tenant-id": "tenant-123",
  "x-company-id": "company-456"
}
Body: {
  "asset_name": "Laptop Dell XPS",
  "category_id": "cat-789",
  "location_id": "loc-012",
  "status": "ACTIVE"
}
```

**Response:**
```json
{
  "id": "asset-123",
  "tenant_id": "tenant-123",
  "company_id": "company-456",
  "asset_code": "AST-1234567890-5678",
  "asset_name": "Laptop Dell XPS",
  "category_id": "cat-789",
  "location_id": "loc-012",
  "status": "ACTIVE",
  "metadata": {},
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "deleted_at": null
}
```

### Query Assets with Filters
```
GET /api/v1/assets?page=1&limit=20&category_id=cat-789&status=ACTIVE&search=Laptop
```

## 🔐 Authentication & Authorization

- **Multi-Tenant Middleware**: Extracts and validates tenant/company from headers
- **Header-based Identification**: Uses `x-tenant-id` and `x-company-id` headers
- **Automatic Filtering**: All operations automatically filtered by tenant/company

## 💾 Database

### Setup PostgreSQL

```bash
# Create database
createdb asset_management

# Create user
createuser asset_user -P

# Grant privileges
psql -c "GRANT ALL PRIVILEGES ON DATABASE asset_management TO asset_user;"
```

### Migrations

```bash
# Generate new migration
npm run migration:generate -- -n AddAssetField

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 📦 Dependencies

- `@nestjs/common` - Core framework
- `@nestjs/typeorm` - ORM integration
- `typeorm` - ORM library
- `pg` - PostgreSQL driver
- `qrcode` - QR code generation
- `class-validator` - Input validation
- `uuid` - UUID generation

## 🧪 Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov
```

## 🔍 Linting & Formatting

```bash
# Run ESLint
npm run lint

# Format code
npm run format
```

## 📄 File Upload

- **Max Size**: 5MB (configurable via `MAX_FILE_SIZE` env var)
- **Destination**: `./uploads` directory
- **Supported Types**: All file types (validation at frontend)
- **URL Pattern**: `/uploads/{filename}`

## 🚀 Performance Considerations

1. **Database Indexing**: Indexes on tenant_id, company_id, asset_code
2. **Query Optimization**: Eager loading of relations where needed
3. **Pagination**: Default limit 20, max 100 per page
4. **Caching**: Implement Redis for frequently accessed categories
5. **Soft Deletes**: Use `deleted_at` filter in queries

## 🔗 Error Handling

All errors return consistent format:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "BadRequest"
}
```

Common Error Codes:
- `400`: Bad Request (validation errors)
- `403`: Forbidden (access denied)
- `404`: Not Found (resource not found)
- `500`: Internal Server Error

## 📊 Audit Logging

Consider implementing audit logs for:
- Asset creation/updates/deletes
- Media uploads
- QR code generation
- Access attempts

## 🚀 Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Setup database backups
- [ ] Enable query logging
- [ ] Setup error monitoring
- [ ] Configure rate limiting
- [ ] Setup API documentation (Swagger)
- [ ] Load test the API
- [ ] Setup CI/CD pipeline

## 📞 Support

For issues, check the main repository documentation or create an issue.
