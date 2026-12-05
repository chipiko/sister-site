import { createClient } from '@supabase/supabase-js';

// Publishable key საჯაროა და ბრაუზერში მისი გამოყენება უსაფრთხოა:
// მონაცემებს იცავს ბაზის წესები (RLS), იხ. supabase/favorites.sql.
// secret / service_role გასაღები აქ არასდროს ჩაწეროთ!
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://isuyhespfslpetdmgcbo.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_81ZMe3fbzozNlfWJi253VA_LRKDB53x';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
