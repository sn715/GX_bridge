import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { useJournal } from "./journal";
import { Account, avatarUrl, supabase } from "./supabase";

// Sign-in by text code, and the signed-in person's row in `profiles`.
// Each action returns an error message ready to show on screen, or null when it worked.

// Mirrors the database's username_format rule (supabase/migrations/*_profiles.sql).
export const USERNAME_PATTERN = /^[a-z0-9_][a-z0-9._]{1,18}[a-z0-9_]$/;
export const isValidUsername = (name: string) => USERNAME_PATTERN.test(name) && !name.includes("..");

type ProfileChanges = Partial<Pick<Account, "username" | "display_name" | "avatar_path">>;

type AuthContextValue = {
  // False until the saved session (and its profile) has loaded, so screens don't flash the wrong place.
  ready: boolean;
  session: Session | null;
  account: Account | null;
  sendCode: (phoneDigits: string) => Promise<string | null>;
  verifyCode: (phoneDigits: string, code: string) => Promise<string | null>;
  saveProfile: (changes: ProfileChanges) => Promise<string | null>;
  uploadAvatar: (uri: string, mimeType?: string) => Promise<string | null>;
  isUsernameAvailable: (name: string) => Promise<boolean | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// The app only takes US numbers for now: 10 digits, sent as +1XXXXXXXXXX.
const toE164 = (digits: string) => `+1${digits}`;

const NETWORK_ERROR = "couldn't reach bridge. check your connection and try again.";

function friendlyError(error: { message?: string; code?: string; status?: number } | null): string | null {
  if (!error) return null;
  const message = error.message?.toLowerCase() ?? "";
  if (error.code === "otp_expired" || message.includes("invalid") || message.includes("expired"))
    return "that code didn't work. check it or send a new one.";
  if (error.code === "over_sms_send_rate_limit" || error.status === 429 || message.includes("rate limit"))
    return "too many tries. wait a minute and try again.";
  if (error.code === "23505") return "that handle is taken.";
  if (message.includes("network") || message.includes("fetch")) return NETWORK_ERROR;
  return "something went wrong. try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { updateProfile, reset } = useJournal();
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  // Which user the current `account` was loaded for: undefined before anything has loaded, null when signed out.
  // Comparing it with the session's user (rather than a plain "loaded" flag) keeps `ready` false in the
  // moment between a session arriving and its profile loading, which would otherwise look like "no handle yet".
  const [accountLoadedFor, setAccountLoadedFor] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    // Fires once with the saved session (or none), then on every sign-in, sign-out and token refresh.
    // Don't await Supabase calls inside this callback; the profile loads in the effect below.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setSessionLoaded(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const loadAccount = useCallback(async (id: string) => {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
    if (!error) setAccount(data);
    return error;
  }, []);

  useEffect(() => {
    if (!userId) {
      setAccount(null);
      setAccountLoadedFor(null);
      return;
    }
    loadAccount(userId).finally(() => setAccountLoadedFor(userId));
  }, [userId, loadAccount]);

  // Screens read name, handle and photo from the journal profile, so copy saved values over.
  useEffect(() => {
    if (!account) return;
    updateProfile({
      ...(account.display_name ? { name: account.display_name } : {}),
      ...(account.username ? { handle: account.username } : {}),
      ...(account.avatar_path ? { photoUri: avatarUrl(account.avatar_path) } : {}),
    });
    // updateProfile only changes when the journal provider remounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);

  const saveProfile = useCallback(
    async (changes: ProfileChanges): Promise<string | null> => {
      if (!userId) return "you're signed out. sign in again.";
      try {
        const { data, error } = await supabase.from("profiles").update(changes).eq("id", userId).select().single();
        if (error) return friendlyError(error);
        setAccount(data);
        return null;
      } catch {
        return NETWORK_ERROR;
      }
    },
    [userId],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ready: sessionLoaded && accountLoadedFor === userId,
      session,
      account,

      sendCode: async (phoneDigits) => {
        try {
          const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phoneDigits) });
          return friendlyError(error);
        } catch {
          return NETWORK_ERROR;
        }
      },

      verifyCode: async (phoneDigits, code) => {
        try {
          const { error } = await supabase.auth.verifyOtp({ phone: toE164(phoneDigits), token: code, type: "sms" });
          return friendlyError(error);
        } catch {
          return NETWORK_ERROR;
        }
      },

      saveProfile,

      uploadAvatar: async (uri, mimeType = "image/jpeg") => {
        if (!userId) return "you're signed out. sign in again.";
        try {
          const body = await (await fetch(uri)).arrayBuffer();
          const extension = mimeType.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
          // A new file name each time, so phones and the CDN never show a cached old photo.
          const path = `${userId}/${Date.now()}.${extension}`;
          const { error } = await supabase.storage.from("avatars").upload(path, body, { contentType: mimeType });
          if (error) return "couldn't upload that photo. try a different one.";
          const previous = account?.avatar_path;
          const saveError = await saveProfile({ avatar_path: path });
          if (saveError) return saveError;
          if (previous) await supabase.storage.from("avatars").remove([previous]);
          return null;
        } catch {
          return NETWORK_ERROR;
        }
      },

      isUsernameAvailable: async (name) => {
        if (name === account?.username) return true;
        const { data, error } = await supabase.rpc("is_username_available", { name });
        return error ? null : data;
      },

      signOut: async () => {
        await supabase.auth.signOut();
        reset();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessionLoaded, accountLoadedFor, session, account, userId, saveProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
