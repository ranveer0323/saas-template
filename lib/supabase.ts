import { auth } from "@clerk/nextjs/server"
import { createClient } from "@supabase/supabase-js"

export const createSupabaseClient = () => {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        async accessToken() {
            return ((await auth()).getToken());
        }
    }
    )
}

export const createSupabaseServiceRoleClient = () => {
    // This client uses the service_role key to bypass RLS.
    // It's designed for secure, server-only environments.
    // The auth options prevent it from trying to manage user sessions.
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  };