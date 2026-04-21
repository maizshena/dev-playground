import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://iwobfvkkvixoabdcfhwv.supabase.co";
const supabaseKey = "sb_publishable_3FF3k6gYOg-EQNf_1z6CTQ_OcsQURol";

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: false,
        detectSessionInUrl: false,
    },
})
