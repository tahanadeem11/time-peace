import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ieimtzedcxhgzzymjlzh.supabase.co';
const serviceRoleKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllaW10emVkY3hoZ3p6eW1qbHpoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDk1MjU3MSwiZXhwIjoyMDgwNTI4NTcxfQ.zxkHZDQyuOSoigLkRpvTAoIgqzTfehHj5AhXQOLd2Mo';

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing Supabase admin environment variables');
}

// Admin client with service role key - use only on server-side or in secure contexts
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

