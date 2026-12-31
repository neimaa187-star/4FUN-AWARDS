import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://oqazirjqsaqwfgqkqrfy.supabase.co";

const supabaseKey = "sb_publishable_m5SDhPF2afZRlHRuSgKyiQ_tN4Pjyor";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);