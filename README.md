# 🚀 SaaS Template

A modern, production-ready SaaS template built with Next.js, Supabase, and Clerk. Features a beautiful dashboard with shadcn/ui components and a fully configured authentication system.

## ✨ Features

- 🔐 **Authentication** - Powered by [Clerk](https://clerk.com) with ready-to-use sign-in/sign-up pages
- 💾 **Database** - [Supabase](https://supabase.com) integration with Row Level Security (RLS)
- 🎨 **UI Components** - Beautiful components from [shadcn/ui](https://ui.shadcn.com)
- 📱 **Responsive Dashboard** - Collapsible sidebar with navigation and placeholder cards
- ⚡ **Next.js 16** - Latest version with App Router
- 🎯 **TypeScript** - Full type safety
- 💅 **Tailwind CSS** - Modern styling with CSS variables
- 🔄 **Middleware** - Pre-configured Clerk middleware for route protection

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - [Installation Guide](https://pnpm.io/installation)

### Installing pnpm

If you don't have pnpm installed, run:

```bash
npm install -g pnpm
```

Or using other methods from the [official documentation](https://pnpm.io/installation).

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd saas-template
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Clerk Authentication

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Create a new application or select an existing one
3. Navigate to **API Keys** in the sidebar
4. Copy your **Publishable Key** and **Secret Key**

**Configure Clerk:**

- The sign-in and sign-up pages are already set up at `/sign-in` and `/sign-up`
- Middleware (`proxy.ts`) is pre-configured to protect routes
- Update your Clerk dashboard **Paths** settings:
  - Sign-in URL: `/sign-in`
  - Sign-up URL: `/sign-up`
  - After sign-in URL: `/dashboard`
  - After sign-up URL: `/dashboard`

📚 **Clerk Documentation:** [https://clerk.com/docs](https://clerk.com/docs)

### 4. Set Up Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Wait for the project to finish setting up
4. Navigate to **Settings** → **API**
5. Copy the following:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **anon public** key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **service_role** key (SUPABASE_SERVICE_ROLE_KEY) - Keep this secret!

**Set Up Database (Using SQL Editor):**

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **New Query**
3. Run the following SQL to set up database with Clerk authentication and multi-tenant organization support:

```sql
-- ============================================
-- Organizations Table
-- ============================================
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- User Profiles Table (Links Clerk users to organizations)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT UNIQUE NOT NULL, -- Clerk user ID
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'member', -- e.g., 'admin', 'member'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Example: Positions Table (Multi-tenant data)
-- ============================================
CREATE TABLE IF NOT EXISTS public.positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'open',
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Enable Row Level Security (RLS)
-- ============================================
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.positions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies for Profiles
-- ============================================
-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (clerk_user_id = auth.jwt()->>'sub');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (clerk_user_id = auth.jwt()->>'sub');

-- ============================================
-- RLS Policies for Organizations
-- ============================================
-- Users can view their organization
CREATE POLICY "Users can view own organization"
  ON public.organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- ============================================
-- RLS Policies for Positions (Multi-tenant example)
-- ============================================
-- 1. Allow users to read positions from their own org
CREATE POLICY "read positions in org"
  ON public.positions
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- 2. Allow users to insert positions into their org
CREATE POLICY "insert positions in org"
  ON public.positions
  FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- 3. Allow users to update positions in their org
CREATE POLICY "update positions in org"
  ON public.positions
  FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- 4. Allow users to delete positions in their org
CREATE POLICY "delete positions in org"
  ON public.positions
  FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id
      FROM public.profiles
      WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- ============================================
-- Indexes for Performance
-- ============================================
CREATE INDEX idx_profiles_clerk_user_id ON public.profiles(clerk_user_id);
CREATE INDEX idx_profiles_organization_id ON public.profiles(organization_id);
CREATE INDEX idx_positions_organization_id ON public.positions(organization_id);

-- ============================================
-- Helper Function to Get Current User's Organization
-- ============================================
CREATE OR REPLACE FUNCTION public.get_user_organization_id()
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT organization_id
  FROM public.profiles
  WHERE clerk_user_id = auth.jwt()->>'sub'
  LIMIT 1;
$$;
```

**Understanding the RLS Setup:**

- **Clerk Integration:** Uses `auth.jwt()->>'sub'` to get the Clerk user ID from the JWT token
- **Multi-tenant:** Each organization's data is isolated using RLS policies
- **Profiles Table:** Links Clerk users to organizations
- **Example Table:** The `positions` table demonstrates how to apply RLS to any multi-tenant data
- **Performance:** Indexes are added for common query patterns

**Next Steps:**
- Create an organization when a user signs up
- Link the user's profile to the organization
- Use the `positions` table pattern for your own tables

**Configure Supabase with Clerk:**

The template is already configured to use Clerk JWT tokens with Supabase. The `createSupabaseClient()` function in `lib/supabase.ts` automatically handles this.

📚 **Supabase Documentation:** [https://supabase.com/docs](https://supabase.com/docs)

### 5. Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Fill in your environment variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **Important:** Never commit `.env.local` to version control!

### 6. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 📁 Project Structure

```
saas-template/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/        # Clerk sign-in page
│   │   └── sign-up/        # Clerk sign-up page
│   ├── dashboard/          # Dashboard page with sidebar
│   ├── api/                # API routes
│   ├── layout.tsx          # Root layout with Clerk provider
│   └── page.tsx            # Home page
├── components/
│   └── ui/                 # shadcn/ui components
├── lib/
│   ├── supabase.ts         # Supabase client configuration
│   └── utils.ts            # Utility functions
├── hooks/                  # Custom React hooks
├── public/                 # Static files
├── proxy.ts                # Clerk middleware configuration
└── components.json         # shadcn/ui configuration
```

## 🎨 Adding New UI Components

This project uses shadcn/ui. To add new components:

```bash
pnpm dlx shadcn@latest add [component-name]
```

For example:

```bash
pnpm dlx shadcn@latest add button dialog table
```

Browse all available components at [ui.shadcn.com](https://ui.shadcn.com).

## 🔒 Route Protection

Routes are automatically protected using Clerk middleware (`proxy.ts`). The middleware:

- Protects all routes except static files and Next.js internals
- Always runs for API routes
- Allows public access to sign-in and sign-up pages

To customize route protection, edit `proxy.ts`.

## 🗄️ Database Usage

### Client Component Example:

```typescript
'use client'

import { createSupabaseClient } from '@/lib/supabase'

export default function MyComponent() {
  const supabase = createSupabaseClient()
  
  // Use supabase client
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
}
```

### Server Component Example:

```typescript
import { createSupabaseClient } from '@/lib/supabase'

export default async function MyServerComponent() {
  const supabase = createSupabaseClient()
  
  // Use supabase client
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
}
```

### Using Service Role (Admin Operations):

```typescript
import { createSupabaseServiceRoleClient } from '@/lib/supabase'

export async function someAdminOperation() {
  const supabase = createSupabaseServiceRoleClient()
  
  // This bypasses RLS - use carefully!
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
}
```

## 📦 Build for Production

```bash
pnpm build
pnpm start
```

## 🚀 Deployment

### Deploy to Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository on Vercel
3. Add your environment variables in the Vercel dashboard
4. Deploy!

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/saas-template)

### Environment Variables on Vercel

Add these in **Project Settings** → **Environment Variables**:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Authentication:** [Clerk](https://clerk.com/)
- **Database:** [Supabase](https://supabase.com/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Package Manager:** [pnpm](https://pnpm.io/)

## 📚 Useful Links

- **Next.js Documentation:** [https://nextjs.org/docs](https://nextjs.org/docs)
- **Clerk Documentation:** [https://clerk.com/docs](https://clerk.com/docs)
- **Supabase Documentation:** [https://supabase.com/docs](https://supabase.com/docs)
- **shadcn/ui Components:** [https://ui.shadcn.com](https://ui.shadcn.com)
- **Tailwind CSS:** [https://tailwindcss.com/docs](https://tailwindcss.com/docs)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 💡 Support

If you have any questions or need help, please open an issue or reach out to the community.

---

**Built with ❤️ using Next.js, Supabase, and Clerk**
