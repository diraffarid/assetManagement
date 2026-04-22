# ⚡ Quick Start Guide

Get the Asset Management System running in **5 minutes**! 🚀

## 🏃 Express Setup (Recommended: Docker)

### Option 1: Docker Compose (Fastest)

```bash
# Make sure Docker is installed
docker --version

# From project root
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop everything
docker-compose down
```

✅ Access at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/v1
- Database: postgres://localhost:5432

---

## 🛠️ Manual Setup

### Prerequisite Check

```bash
node --version      # Should be ≥18.x
npm --version       # Should be ≥8.x
psql --version      # PostgreSQL should be installed
```

### 1️⃣ Database Setup (5 min)

```bash
# Create database
createdb asset_management

# Create user
psql -c "CREATE USER asset_user WITH PASSWORD 'password';"
psql -c "GRANT ALL PRIVILEGES ON DATABASE asset_management TO asset_user;"
```

### 2️⃣ Backend Setup (2 min)

```bash
cd backend

# Install
npm install

# Configure
cp .env.example .env
# Edit .env: DB_PASSWORD=password

# Create uploads folder
mkdir -p uploads

# Start
npm run dev
```

✅ Backend ready: http://localhost:3001

### 3️⃣ Frontend Setup (2 min)

```bash
cd ../frontend

# Install
npm install

# Configure
cp .env.example .env.local
# Optional: edit NEXT_PUBLIC_TENANT_ID and NEXT_PUBLIC_COMPANY_ID

# Start
npm run dev
```

✅ Frontend ready: http://localhost:3000

---

## ✨ First Steps

### Create a Category (API)

```bash
curl -X POST http://localhost:3001/api/v1/categories \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456" \
  -d '{"name":"Laptop","useful_life":36}'
```

### Create an Asset (Web UI)

1. Go to http://localhost:3000
2. Click "Create Asset"
3. Fill form & submit

### Generate QR Code

1. Go to asset detail
2. Click "Generate QR Code"
3. Download

---

## 🆘 Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :3000

# macOS/Linux
lsof -i :3000
```

### Database Connection Error

```bash
# Check PostgreSQL is running
psql -U postgres -l

# Verify credentials in .env
grep DB_ backend/.env
```

### Can't Connect Frontend to Backend

```bash
# Verify backend is running
curl http://localhost:3001/api/v1/categories \
  -H "x-tenant-id: tenant-123" \
  -H "x-company-id: company-456"
```

---

## 📚 Documentation

- **Full Setup**: See `SETUP.md`
- **Backend Docs**: See `backend/README.md`
- **Frontend Docs**: See `frontend/README.md`
- **Implementation**: See `IMPLEMENTATION_NOTES.md`

---

## 🚀 Common Commands

### Backend

```bash
cd backend

npm run dev          # Development mode
npm run build        # Production build
npm run test         # Run tests
npm run lint         # Lint code
npm run format       # Format code
```

### Frontend

```bash
cd frontend

npm run dev          # Development mode
npm run build        # Production build
npm run start        # Start built app
npm run test         # Run tests
npm run lint         # Lint code
```

### Database

```bash
cd backend

npm run migration:generate  # Create migration
npm run migration:run       # Run migrations
npm run migration:revert    # Revert migration
```

---

## 📋 API Cheatsheet

```bash
# Headers required for all requests
-H "x-tenant-id: tenant-123"
-H "x-company-id: company-456"

# BASE URL
BASE=http://localhost:3001/api/v1

# List Assets
curl $BASE/assets

# Create Asset
curl -X POST $BASE/assets -d '{"asset_name":"...","category_id":"..."}'

# Get Asset
curl $BASE/assets/{id}

# Update Asset
curl -X PUT $BASE/assets/{id} -d '{"asset_name":"..."}'

# Delete Asset
curl -X DELETE $BASE/assets/{id}

# List Categories
curl $BASE/categories

# Generate QR
curl -X POST $BASE/assets/{id}/qr

# Upload Media
curl -X POST $BASE/assets/{id}/media -F "file=@image.jpg"
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL running
- [ ] Database created
- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can create assets via UI
- [ ] Can generate QR codes
- [ ] Can upload media

## 🎉 You're Ready!

Once verified above, your Asset Management System is **production-ready for development**! 

**Next Steps:**
1. Explore the codebase
2. Read the full documentation
3. Start customizing for your needs
4. Deploy to production

---

**Questions?** Check the detailed documentation in README.md or SETUP.md
