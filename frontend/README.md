# Asset Management Frontend

Next.js-based web interface for Asset Management System with React Query integration.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

**Frontend runs on**: http://localhost:3000

## 📁 Directory Structure

```
src/
├── pages/
│   ├── _app.tsx                 # App wrapper with providers
│   ├── index.tsx                # Home page
│   └── assets/
│       ├── index.tsx            # Asset list page
│       ├── create.tsx           # Create asset page
│       ├── [id].tsx             # Asset detail page
│       └── [id]/
│           └── edit.tsx         # Edit asset page
├── components/
│   ├── AssetTable.tsx           # Asset list table
│   ├── AssetForm.tsx            # Asset form component
│   ├── QRViewer.tsx             # QR code viewer
│   ├── UploadMedia.tsx          # Media upload component
│   └── index.ts                 # Component exports
├── services/
│   ├── api-client.ts            # API client with axios
│   └── index.ts                 # Service exports
├── hooks/
│   ├── useAssets.ts             # React Query hooks
│   └── index.ts                 # Hook exports
├── types/
│   ├── asset.ts                 # TypeScript interfaces
│   └── index.ts                 # Type exports
└── styles/
    └── globals.css              # Global styles
```

## 🎨 Pages & Components

### Pages

1. **Home** (`/`)
   - Welcome page with navigation
   - Links to asset list and create asset

2. **Asset List** (`/assets`)
   - Display all assets in table format
   - Search by asset code/name
   - Filter by status and category
   - Pagination support
   - Action buttons (View, Edit, Delete)

3. **Create Asset** (`/assets/create`)
   - Form to create new asset
   - Category selection
   - Location input
   - Status selection

4. **Asset Detail** (`/assets/[id]`)
   - Display asset information
   - View QR code
   - Upload media files
   - Media gallery

5. **Edit Asset** (`/assets/[id]/edit`)
   - Edit asset information
   - Update status, location, category

### Components

1. **AssetTable**
   - Displays assets in table format
   - Action buttons for CRUD operations
   - Status badges with color coding
   - Loading and empty states

2. **AssetForm**
   - Reusable form for create/edit
   - Form validation with Zod
   - React Hook Form integration
   - Category dropdown

3. **QRViewer**
   - Display QR code image
   - Generate QR code button
   - Download QR code functionality

4. **UploadMedia**
   - File upload input
   - Media list display
   - Delete media functionality
   - File size and type display

## 🔧 Services

### API Client (`api-client.ts`)

Axios-based HTTP client with:
- Automatic tenant/company header injection
- Error handling and interceptors
- TypeScript support
- All API endpoints

**Available Methods:**
```typescript
// Assets
getAssets(params)
getAsset(id)
createAsset(data)
updateAsset(id, data)
deleteAsset(id)

// QR Codes
generateQRCode(assetId)
getQRCode(assetId)

// Media
uploadMedia(assetId, file, type)
getAssetMedia(assetId)
deleteMedia(assetId, mediaId)

// Categories
getCategories()
getCategory(id)
createCategory(data)
updateCategory(id, data)
deleteCategory(id)
```

## 🎣 React Query Hooks (`useAssets.ts`)

Custom hooks for data fetching and mutations:

```typescript
// Query Hooks
useGetAssets(params)          // Fetch asset list
useGetAsset(id)               // Fetch single asset
useGetCategories()            // Fetch categories
useGetQRCode(assetId)         // Fetch QR code

// Mutation Hooks
useCreateAsset()              // Create asset
useUpdateAsset()              // Update asset
useDeleteAsset()              // Delete asset
useGenerateQRCode()           // Generate QR code
useUploadMedia()              // Upload media
useDeleteMedia()              // Delete media
useCreateCategory()           // Create category
useUpdateCategory()           // Update category
useDeleteCategory()           // Delete category
```

**Example Usage:**
```typescript
const { data, isLoading } = useGetAssets({ page: 1, limit: 20 });
const createAsset = useCreateAsset();

await createAsset.mutateAsync({
  asset_name: "New Asset",
  category_id: "cat-123"
});
```

## 📋 Type Definitions

### Asset
```typescript
interface Asset {
  id: string;
  asset_code: string;
  asset_name: string;
  category_id: string;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "RETIRED";
  created_at: Date;
  updated_at: Date;
  category?: AssetCategory;
  tags?: AssetTag[];
  media?: AssetMedia[];
}
```

## 🎯 Form Validation

Using React Hook Form + Zod for schema validation:

```typescript
const assetFormSchema = z.object({
  asset_name: z.string().min(3),
  category_id: z.string().uuid(),
  location_id: z.string().uuid().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE", "RETIRED"]).optional(),
});
```

## 🔐 Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_TENANT_ID=your-tenant-id
NEXT_PUBLIC_COMPANY_ID=your-company-id
```

## 🎨 Styling with Tailwind CSS

The project uses Tailwind CSS for styling with custom color schemes:

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: "#3b82f6",     // Blue
        secondary: "#8b5cf6",   // Purple
        success: "#10b981",     // Green
        danger: "#ef4444",      // Red
        warning: "#f59e0b",     // Amber
      },
    },
  },
};
```

## 📦 Dependencies

- `next` - React framework
- `react` & `react-dom` - React library
- `@tanstack/react-query` - Data fetching
- `axios` - HTTP client
- `react-hook-form` - Form management
- `zod` - Schema validation
- `react-hot-toast` - Toast notifications
- `react-icons` - Icon library
- `tailwindcss` - CSS framework

## 🚀 Performance Optimizations

1. **React Query**
   - Automatic caching
   - Stale time configuration
   - Retry logic

2. **Image Optimization**
   - Next.js Image component for optimization
   - Lazy loading support

3. **Code Splitting**
   - Automatic with Next.js
   - Dynamic imports when needed

4. **Bundle Size**
   - Tree shaking with production build
   - Minification enabled

## 🧪 Testing

```bash
# Run tests
npm run test

# Watch mode
npm run test:watch
```

## 📄 Deployment

### Vercel (Recommended)

```bash
# Connect repository to Vercel
# Environment variables are set in Vercel dashboard
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY .next ./.next
COPY public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

### Manual Deployment

```bash
# Build
npm run build

# Start
npm start
```

## 🔍 Common Issues

### API Connection Issues

1. Verify backend is running on `http://localhost:3001`
2. Check environment variables in `.env.local`
3. Ensure headers include `x-tenant-id` and `x-company-id`

### Form Submission Errors

1. Check console for validation errors
2. Verify all required fields are filled
3. Check API responses in Network tab

### Media Upload Issues

1. Ensure file size is less than 5MB
2. Check file permissions in uploads directory
3. Verify backend is serving files correctly

## 🚀 Best Practices

1. **Use React Query Hooks**: Always use custom hooks instead of direct API calls
2. **Error Handling**: Display toast notifications for errors
3. **Loading States**: Show loading indicators during async operations
4. **Type Safety**: Always use TypeScript interfaces
5. **Component Reusability**: Create small, reusable components
6. **Environment Variables**: Use NEXT_PUBLIC_ prefix for client-side env vars

## 📱 Responsive Design

The frontend is fully responsive:
- Mobile-first design
- Tailwind CSS responsive utilities
- Tested on various screen sizes

## 🔗 Integration with Backend

The frontend communicates with backend via:
1. HTTP requests through Axios
2. REST API endpoints
3. Required headers for tenant/company identification
4. Authentication via JWT (when implemented)

## 📞 Support

For issues or questions, refer to:
- Main README.md for project overview
- Backend README.md for API documentation
- Component files for implementation details

---

**Built with ❤️ for efficient asset management**
