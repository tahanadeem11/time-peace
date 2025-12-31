import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_NEXT_PUBLIC_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || 'https://ieimtzedcxhgzzymjlzh.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_NEXT_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllaW10emVkY3hoZ3p6eW1qbHpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NTI1NzEsImV4cCI6MjA4MDUyODU3MX0.7JxtMizM7IInMkyqP9w-zkXo0ex9cMcRIw-7FH-IBbM';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

