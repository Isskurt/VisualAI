import { createClient } from '@supabase/supabase-js';
const SUPABASE_URL = 'https://ubrnybvjrwqrarlpfbci.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVicm55YnZqcndxcmFybHBmYmNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMDExNjksImV4cCI6MjA5Nzc3NzE2OX0.LMH64c6Ojgi1GHzlpCnXwumeqLlWcLDMUmpyvuQcz-8';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);