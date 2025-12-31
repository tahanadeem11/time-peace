# Timepeace Platform

A complete, modern, responsive, and fully customizable online watch store (e-commerce platform) specializing in luxury and fashion watches from multiple brands, with a powerful and intuitive admin dashboard.

## Features

### Customer-Facing Website
- Beautiful, minimalist, and luxurious homepage with hero banner, featured products, collections, and brands
- Full product catalog with advanced filtering and sorting
- Product detail pages with image galleries, specifications, and related products
- Shopping cart and wishlist functionality
- Multi-step checkout process
- Collection and brand pages with dynamic routing
- Policy pages (FAQ, Shipping & Returns, Warranty)
- Fully responsive design with premium animations

### Admin Panel
- Secure authentication system
- Dashboard with overview statistics
- Product management (CRUD operations)
- Collection and brand management
- Order management with status updates
- Homepage customization
- Discount management system
- Settings management

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Routing**: React Router v6
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Forms**: React Hook Form, Zod validation

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and API keys from the Supabase dashboard
3. Update the Supabase credentials in `src/lib/supabase.ts` and `src/lib/supabase-admin.ts`

### 3. Database Setup

1. Open the Supabase SQL Editor
2. Run the SQL script from `supabase-schema.sql` to create all tables
3. Run the SQL script from `supabase-seed.sql` to populate initial data

**Important**: The seed script includes default admin credentials:
- Email: `admin@chronos.com`
- Password: `admin123` (you should change this in production!)

### 4. Environment Variables

Create a `.env.local` file (or update the hardcoded values in `src/lib/supabase.ts`):

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 5. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:8080`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── admin/          # Admin-specific components
│   ├── home/           # Homepage sections
│   ├── layout/         # Layout components (Header, Footer)
│   ├── shop/           # Shop-related components
│   └── ui/             # shadcn/ui components
├── lib/                # Utilities and configurations
│   ├── supabase.ts     # Supabase client
│   └── productAdapter.ts # Data transformation utilities
├── pages/              # Page components
│   ├── admin/         # Admin panel pages
│   └── ...            # Customer-facing pages
├── services/           # API service layer
│   ├── products.ts
│   ├── brands.ts
│   ├── collections.ts
│   ├── orders.ts
│   └── admin.ts
└── store/             # Zustand stores
    └── cartStore.ts   # Cart and wishlist state
```

## Database Schema

The application uses the following main tables:
- `brands` - Watch brands
- `collections` - Product collections
- `products` - Product catalog
- `orders` - Customer orders
- `homepage_sections` - Homepage configuration
- `discounts` - Sales and discounts
- `admin_users` - Admin user accounts

## Admin Access

1. Navigate to `/admin/login`
2. Use the default credentials (change in production!)
3. Access the full admin dashboard

## Design System

The application uses a premium color scheme:
- **Gold**: Primary accent color (`hsl(43, 74%, 49%)`)
- **Obsidian**: Dark background (`hsl(220, 20%, 8%)`)
- **Charcoal**: Secondary background (`hsl(220, 15%, 13%)`)
- **Cream**: Text color (`hsl(40, 30%, 92%)`)

Typography:
- **Headings**: Playfair Display (serif)
- **Body**: Inter (sans-serif)

## Production Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to your hosting provider (Vercel, Netlify, etc.)

3. Set up environment variables in your hosting platform

4. Update Supabase RLS (Row Level Security) policies for production

5. Change default admin credentials

## Notes

- The admin authentication uses Supabase Auth. Make sure to configure authentication providers in your Supabase dashboard.
- Image uploads for products would use Supabase Storage (implementation placeholder included)
- Payment processing is not implemented - integrate with Stripe, PayPal, or your preferred payment gateway
- Email notifications would require a service like SendGrid or Resend

## License

This project is private and proprietary.
