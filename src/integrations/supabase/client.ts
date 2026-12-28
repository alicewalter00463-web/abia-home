import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// These are public values. Never put a service role key in browser code.
const SUPABASE_URL =
  import.meta.env["VITE_SUPABASE_URL"] || "https://wpvcmybyevlmjpvxgsir.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  "sb_publishable_o391p4YMln-fTu1gPmcx2g_omUSJ_gz";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
