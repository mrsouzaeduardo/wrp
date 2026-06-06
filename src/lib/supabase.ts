import { createClient } from "@supabase/supabase-js";

const metaEnv = (import.meta as any).env || {};

const supabaseUrl = metaEnv.VITE_SUPABASE_URL || "https://nxqlqwrlemjubyxwovdn.supabase.co";
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54cWxxd3JsZW1qdWJ5eHdvdmRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3NTg3MTEsImV4cCI6MjA5NjMzNDcxMX0.xrWPZan1-FXyfR4b4zBdJ2QVZAFTRqecyoWbJdblQ6Y";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
