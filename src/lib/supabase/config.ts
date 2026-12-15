// Public Supabase connection details. Both values are designed to be shipped to browsers;
// row level security in the database decides what they can read or write.
// Environment variables override them (e.g. for a staging project).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://loyhpuundkuofodubuwm.supabase.co";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_Df0gBTeSBbdihbl9w3GL8Q_h48y2Tey";
