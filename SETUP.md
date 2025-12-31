# Setup Guide - Timepeace Platform

This guide will walk you through setting up the complete e-commerce platform.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- npm or yarn package manager

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Create a new project (or use existing one)
3. Wait for the project to be fully provisioned (takes 1-2 minutes)

## Step 3: Configure Supabase Credentials

The Supabase credentials are already hardcoded in the source files for convenience:
- `src/lib/supabase.ts`
- `src/lib/supabase-admin.ts`

**For production**, you should:
1. Create a `.env.local` file in the root directory
2. Add these variables:
```env
VITE_SUPABASE_URL=https://ieimtzedcxhgzzymjlzh.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllaW10emVkY3hoZ3p6eW1qbHpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NTI1NzEsImV4cCI6MjA4MDUyODU3MX0.7JxtMizM7IInMkyqP9w-zkXo0ex9cMcRIw-7FH-IBbM
VITE_SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllaW10emVkY3hoZ3p6eW1qbHpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDk1MjU3MSwiZXhwIjoyMDgwNTI4NTcxfQ.zxkHZDQyuOSoigLkRpvTAoIgqzTfehHj5AhXQOLd2Mo
```

3. Update the supabase.ts files to read from environment variables

## Step 4: Set Up Database Schema

1. Open your Supabase project dashboard
2. Go to **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy the entire contents of `supabase-schema.sql`
5. Paste it into the SQL editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for confirmation that all tables were created

**Important**: This script will DROP existing tables if they exist, so make sure you're okay with that.

## Step 5: Set Up Storage Bucket

1. Still in the SQL Editor
2. Click **New Query** again
3. Copy the entire contents of `supabase-storage-setup.sql`
4. Paste it into the SQL editor
5. Click **Run**
6. You should see confirmation that the bucket was created

This creates the `uploads` storage bucket for:
- Favicon uploads
- Logo uploads
- Page hero images

**Alternative: Manual Setup via Dashboard**
1. Go to **Storage** in Supabase dashboard
2. Click **New bucket**
3. Name: `uploads`
4. Public bucket: ✅ (checked)
5. File size limit: 5MB
6. Allowed MIME types: `image/jpeg, image/png, image/gif, image/webp, image/svg+xml`
7. Click **Create bucket**

## Step 6: Seed Initial Data

1. Still in the SQL Editor
2. Click **New Query** again
3. Copy the entire contents of `supabase-complete-schema.sql` (or `supabase-seed.sql` if separate)
4. Paste it into the SQL editor
5. Click **Run**
6. You should see confirmation messages for inserted data

This will populate:
- 6 brands (Rolex, Omega, TAG Heuer, etc.)
- 5 collections (Luxury, Sports, Dive, etc.)
- 12 products (watches)
- Default homepage sections
- Default site settings
- Default page content (About, FAQ, Warranty, ShippingReturns)
- Default admin user (see Step 7)

## Step 7: Set Up Authentication

### Option A: Use Supabase Auth (Recommended)

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email settings (or use default)
4. Go to **Authentication** → **Users**
5. Click **Add user** → **Create new user**
6. Enter:
   - Email: `admin@chronos.com`
   - Password: `admin123` (or your preferred password)
   - Auto Confirm User: ✅ (checked)

### Option B: Use Custom Admin Table (Current Implementation)

The seed script creates an admin user in the `admin_users` table, but the current implementation uses Supabase Auth. You'll need to either:

1. **Use Supabase Auth** (recommended): Follow Option A above
2. **Modify the code**: Update `src/pages/admin/Login.tsx` to authenticate against the `admin_users` table instead

## Step 8: Configure Row Level Security (RLS)

For security, you should set up RLS policies:

1. Go to **Authentication** → **Policies** in Supabase dashboard
2. For each table, create policies:

**Products table:**
```sql
-- Allow public read access
CREATE POLICY "Public can read products" ON products
  FOR SELECT USING (true);

-- Only authenticated admins can modify
CREATE POLICY "Admins can modify products" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@chronos.com'
    )
  );
```

**Orders table:**
```sql
-- Users can read their own orders
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT USING (auth.uid()::text = user_email);

-- Admins can read all orders
CREATE POLICY "Admins can read all orders" ON orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'admin@chronos.com'
    )
  );
```

**For now, you can disable RLS for testing:**
```sql
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE brands DISABLE ROW LEVEL SECURITY;
ALTER TABLE collections DISABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_sections DISABLE ROW LEVEL SECURITY;
ALTER TABLE discounts DISABLE ROW LEVEL SECURITY;
```

⚠️ **Warning**: Disabling RLS is only for development. Always enable it in production!

## Step 9: Run the Application

```bash
npm run dev
```

The application will start at `http://localhost:8080`

## Step 10: Test the Application

### Test Customer Routes:
1. ✅ Homepage: `http://localhost:8080/`
2. ✅ Shop: `http://localhost:8080/shop`
3. ✅ Product Detail: `http://localhost:8080/product/[any-product-id]`
4. ✅ Collections: `http://localhost:8080/collections`
5. ✅ Brands: `http://localhost:8080/brands`
6. ✅ Cart: `http://localhost:8080/cart`
7. ✅ Checkout: `http://localhost:8080/checkout`
8. ✅ FAQ: `http://localhost:8080/faq`
9. ✅ Shipping & Returns: `http://localhost:8080/shipping-returns`
10. ✅ Warranty: `http://localhost:8080/warranty`

### Test Admin Panel:
1. Go to: `http://localhost:8080/admin/login`
2. Login with:
   - Email: `admin@chronos.com`
   - Password: `admin123` (or the password you set)
3. You should be redirected to `/admin` dashboard
4. Test all admin routes:
   - Dashboard: `/admin`
   - Products: `/admin/products`
   - Collections: `/admin/collections`
   - Brands: `/admin/brands`
   - Orders: `/admin/orders`
   - Homepage: `/admin/homepage`
   - Discounts: `/admin/discounts`
   - Settings: `/admin/settings`

## Troubleshooting

### Issue: "Missing Supabase environment variables"
**Solution**: The credentials are hardcoded in the source files. If you see this error, check that `src/lib/supabase.ts` has the correct URL and keys.

### Issue: "Failed to load products"
**Solution**: 
1. Check that you ran both SQL scripts (schema and seed)
2. Verify tables exist in Supabase dashboard → Table Editor
3. Check browser console for specific error messages

### Issue: "Admin login not working"
**Solution**:
1. Make sure you created the admin user in Supabase Auth (Step 6)
2. Check that email/password authentication is enabled
3. Verify the email and password are correct
4. Check browser console for authentication errors

### Issue: "Bucket not found" or "StorageApiError"
**Solution**: 
1. Make sure you ran the storage setup script (`supabase-storage-setup.sql`)
2. Or manually create the `uploads` bucket in Storage dashboard
3. Verify the bucket is set to public
4. Check that storage policies are set up correctly

### Issue: "Cannot read property of undefined"
**Solution**: This usually means data isn't loading from Supabase. Check:
1. Network tab in browser DevTools
2. Supabase dashboard → API → Check if requests are being made
3. Verify RLS policies aren't blocking access

## Production Deployment Checklist

Before deploying to production:

- [ ] Change default admin credentials
- [ ] Enable Row Level Security (RLS) with proper policies
- [ ] Set up environment variables properly
- [ ] Configure CORS in Supabase dashboard
- [ ] Set up email service for authentication emails
- [ ] Configure payment gateway (Stripe, PayPal, etc.)
- [ ] Set up image storage (Supabase Storage or CDN)
- [ ] Enable SSL/HTTPS
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure backup strategy
- [ ] Test all critical user flows
- [ ] Set up analytics

## Additional Notes

- The application uses Supabase for backend, so all data is stored in your Supabase project
- Images are currently using placeholder URLs - you'll need to upload actual product images
- Payment processing is not implemented - integrate with your preferred payment gateway
- Email notifications would require a service like SendGrid or Resend
- The admin panel has placeholder forms - full CRUD forms would need to be implemented for production use

## Support

If you encounter any issues:
1. Check the browser console for errors
2. Check Supabase dashboard → Logs for backend errors
3. Verify all SQL scripts ran successfully
4. Ensure authentication is properly configured

