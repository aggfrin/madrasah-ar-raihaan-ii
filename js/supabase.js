import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL =
  "https://rvzlkcqkgjehgrfvvlvx.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_hwZDrD893ToUf9mi2BYmBQ_RNmOLGdp";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
