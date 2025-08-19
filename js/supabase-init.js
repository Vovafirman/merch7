// Supabase client init
// IMPORTANT: pure JS (no <script> tags)
const SUPABASE_URL = "https://eomznhuianjpodnqgrbc.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvbXpuaHVpYW5qcG9kbnFncmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1ODU1MTMsImV4cCI6MjA3MTE2MTUxM30.b8f55U4vPchQLHHnl_fejKnFHobtR1Dr9JEcyXuCUxw";

if (typeof window !== 'undefined' && window.supabase === undefined && typeof supabase !== 'undefined') {
  window.supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
}


