import { createClient } from "@supabase/supabase-js";
const url=process.env.SUPABASE_URL;
const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
export const adminSupabase = url && serviceKey ? createClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}}) : null;
export const publicSupabase = url && process.env.SUPABASE_ANON_KEY ? createClient(url,process.env.SUPABASE_ANON_KEY) : null;
