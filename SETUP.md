# 🚀 Asset Management System - Setup Guide

Complete step-by-step guide to get the Asset Management System up and running.

## 📋 Prerequisites

- **Node.js** ≥ 18.x (Download from https://nodejs.org/)
- **PostgreSQL** ≥ 13.x (Download from https://www.postgresql.org/)
- **npm** or **yarn** (comes with Node.js)
- **Git** (optional, for version control)

### Verify Installation

```bash
# Check Node.js
node --version
npm --version

# Check PostgreSQL
psql --version
```

## 🔧 Step 1: PostgreSQL Setup

### Windows

1. **Install PostgreSQL**
   - Download from https://www.postgresql.org/download/windows/
   - Run the installer
   - Remember the password for `postgres` user
   - Keep default settings (port 5432)

2. **Create Database**
   ```powershell
   psql -U postgres
   ```
   
   ```sql
   CREATE DATABASE asset_management;
   CREATE USER asset_user WITH PASSWORD 'your-password';
   GRANT ALL PRIVILEGES ON DATABASE asset_management TO asset_user;
   \q
   ```

### macOS

```bash
# Install PostgreSQL with Homebrew
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Create database
createdb asset_management

# Create user
psql -d asset_management -c "CREATE USER asset_user WITH PASSWORD 'your-password';"
psql -d asset_management -c "GRANT ALL PRIVILEGES ON DATABASE asset_management TO asset_user;"
```

### Linux (Ubuntu/Debian)

```bash
# Install PostgreSQL
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql

# In PostgreSQL prompt:
CREATE DATABASE asset_management;
CREATE USER asset_user WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE asset_management TO asset_user;
\q
```

## 🏗️ Step 2: Backend Setup

### Clone/Extract Project

```bash
cd assetManagement/backend
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your database credentials
```

**Edit `.backend/.env`:**
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=asset_user
DB_PASSWORD=your-password         # Use password created above
DB_DATABASE=asset_management
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRATION=7d
PORT=3001
NODE_ENV=development
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
QR_CODE_SIZE=200
```

### Create Upload Directory

```bash
mkdir -p uploads
```

### Start Backend

```bash
# Development mode (with auto-reload)
npm run dev

# Or production build
npm run build
npm start
```

✅ Backend should be running on `http://localhost:3001`

## 🎨 Step 3: Frontend Setup

### Navigate to Frontend

```bash
cd ../frontend
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

```bash
# Copy example environment file
cp .env.example .env.local
```

**Edit `frontend/.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_TENANT_ID=tenant-123
NEXT_PUBLIC_COMPANY_ID=company-456
```

### Start Frontend

```bash
npm run dev
```

✅ Frontend should be running on `http://localhost:3000`

## ✅ Verification

### Test Backend API

```bash
# In a new terminal, test the API
curl -X GET http://localhost:3001/api/v1/categories \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456"
```

### Test Frontend

1. Open http://localhost:3000 in your browser
2. You should see the Asset Management System home page
3. Click "View Assets" to navigate to the assets list
4. Click "Create Asset" to create a new asset

## 🐳 Alternative: Docker Setup (Optional)

### Prerequisites

- Docker (https://www.docker.com/products/docker-desktop)
- Docker Compose

### Start All Services

```bash
# From project root
docker-compose up -d

# View logs
docker-compose logs -f
```

### Access Services

- **Backend API**: http://localhost:3001/api/v1
- **Frontend**: http://localhost:3000
- **PostgreSQL**: localhost:5432

### Stop Services

```bash
docker-compose down
```

## 📚 First Steps

### 1. Create a Category

**API Request:**
```bash
curl -X POST http://localhost:3001/api/v1/categories \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456" \
  -d '{
    "name": "Laptop",
    "description": "Computing devices",
    "useful_life": 36,
    "code": "LAP"
  }'
```

Or use the Web UI:
1. Go to http://localhost:3000
2. Navigate to Assets > Create Asset
3. Select category dropdown (if empty, create one first)

### 2. Create an Asset

**API Request:**
```bash
curl -X POST http://localhost:3001/api/v1/assets \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456" \
  -d '{
    "asset_name": "Dell XPS 15",
    "category_id": "YOUR_CATEGORY_ID",
    "location_id": "office-1",
    "status": "ACTIVE"
  }'
```

Or use the Web UI:
1. Go to http://localhost:3000/assets/create
2. Fill in the form
3. Click "Create Asset"

### 3. Generate QR Code

```bash
curl -X POST http://localhost:3001/api/v1/assets/YOUR_ASSET_ID/qr \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456"
```

Or use the Web UI:
1. Navigate to asset detail page
2. Click "Generate QR Code"
3. Download the QR code

### 4. Upload Media

**API Request:**
```bash
curl -X POST http://localhost:3001/api/v1/assets/YOUR_ASSET_ID/media \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456" \
  -F "file=@/path/to/image.jpg"
```

Or use the Web UI:
1. Navigate to asset detail page
2. Scroll to "Media" section
3. Select file and click "Upload"

## 🔧 Troubleshooting

### Backend Won't Start

1. **Port 3001 in use**
   ```bash
   # Windows
   netstat -ano | findstr :3001
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -i :3001
   kill -9 <PID>
   ```

2. **Database Connection Error**
   - Verify PostgreSQL is running
   - Check database credentials in `.env`
   - Ensure database exists

3. **Missing Dependencies**
   ```bash
   npm install
   npm run build
   ```

### Frontend Won't Connect

1. **API URL Error**
   - Check `.env.local` file
   - Ensure backend is running
   - Check browser console for errors

2. **CORS Issues**
   - Verify backend CORS is enabled
   - Check headers are correct

### Database Issues

```bash
# Reset database (careful!)
npx typeorm migration:revert

# Recreate database
dropdb asset_management
createdb asset_management

# Reinitialize
npm run migration:run
```

## 📖 API Documentation

### Required Headers

All API requests require:
```
x-tenant-id: <tenant-uuid>
x-company-id: <company-uuid>
```

### Base URL
```
http://localhost:3001/api/v1
```

### Common Endpoints

```
GET    /assets              - List assets
POST   /assets              - Create asset
GET    /assets/:id          - Get asset
PUT    /assets/:id          - Update asset
DELETE /assets/:id          - Delete asset

GET    /categories          - List categories
POST   /categories          - Create category
GET    /categories/:id      - Get category
PUT    /categories/:id      - Update category
DELETE /categories/:id      - Delete category

POST   /assets/:id/qr       - Generate QR
POST   /assets/:id/media    - Upload media
GET    /assets/:id/media    - Get media
DELETE /assets/:id/media/:mediaId - Delete media
```

## 🚀 Next Steps

1. **Explore the Code**
   - Backend: `backend/src/modules/asset/`
   - Frontend: `frontend/src/pages/assets/`

2. **Read Documentation**
   - Backend README: `backend/README.md`
   - Frontend README: `frontend/README.md`

3. **Customize**
   - Add more asset fields
   - Implement additional features
   - Integrate with authentication

4. **Deploy**
   - TODO: Production deployment guide

## 📞 Getting Help

- Check README files in `/backend` and `/frontend`
- Review code comments
- Check error messages in console/logs
- Create issues on GitHub

## ✨ Success!

If you can:
- ✅ Access http://localhost:3000
- ✅ See a list of assets
- ✅ Create, edit, delete assets
- ✅ Generate QR codes
- ✅ Upload media

**Congratulations! Your Asset Management System is running! 🎉**

---

**Need help?** Refer to the main README.md or check the backend/frontend specific READMEs.
