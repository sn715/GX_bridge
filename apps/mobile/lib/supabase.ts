import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

import type { Database } from "./database.types";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copy apps/mobile/.env.example to .env.local and fill it in.",
  );
}

// Only the publishable key belongs in the app. What each user can read or change is enforced
// by row-level security in the database (see /supabase), not by keeping this key secret.
export const supabase = createClient<Database>(url, key, {
  auth: {
    // Keeps people signed in after the app closes.
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// On a phone, only refresh the session while the app is open; a backgrounded app can't run timers reliably.
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export type Account = Database["public"]["Tables"]["profiles"]["Row"];

export const avatarUrl = (path: string | null) =>
  path ? supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl : null;
