import { createContext, ReactNode, useContext, useMemo, useState } from "react";

import { Entry, Media, PEOPLE, SAMPLE_ENTRIES, Visibility } from "./data";
import { toDateString } from "./format";

// Demo data lives in memory: anything added is gone when the app restarts.

export type { Entry, Media, Visibility } from "./data";

export type Profile = {
  phone: string;
  name: string;
  handle: string;
  bio: string;
  photoUri: string | null;
  artists: string[];
};

// A show being logged. It becomes an Entry when it's saved.
export type Draft = {
  artist: string;
  venue: string;
  city: string;
  date: Date | null;
  supportActs: string;
  media: Media[];
  rating: number;
  note: string;
  visibility: Visibility;
  voiceMemo: number | null;
};

export type DiaryFilter = { year: string | null; artist: string | null; venue: string | null; favoritesOnly: boolean; hasMedia: boolean };
export const NO_FILTER: DiaryFilter = { year: null, artist: null, venue: null, favoritesOnly: false, hasMedia: false };

export type Permission = "camera" | "photos" | "location" | "contacts";

export type Settings = {
  discoverable: boolean;
  keepOriginals: boolean;
  backup: boolean;
  wifiOnly: boolean;
  appearance: "system" | "light" | "dark";
  defaultVisibility: Visibility;
  whoCanTag: "everyone" | "friends" | "no one";
  whoCanSuggest: "everyone" | "friends" | "no one";
  notifications: { showReminders: boolean; buddyTags: boolean; mediaSuggestions: boolean; recap: boolean; nearbyDigest: boolean };
  appleMusic: boolean;
};

const SAMPLE_PROFILE: Profile = {
  phone: "3105550192",
  name: "Edith Chang",
  handle: "edithhchang",
  bio: "los angeles. mostly small rooms, sometimes the greek.",
  photoUri: null,
  artists: ["Ryan Beatty", "Kali Uchis", "Djo"],
};

const EMPTY_PROFILE: Profile = { phone: "", name: "", handle: "", bio: "", photoUri: null, artists: [] };

const DEFAULT_SETTINGS: Settings = {
  discoverable: true,
  keepOriginals: true,
  backup: false,
  wifiOnly: true,
  appearance: "dark",
  defaultVisibility: "private",
  whoCanTag: "friends",
  whoCanSuggest: "friends",
  notifications: { showReminders: true, buddyTags: true, mediaSuggestions: true, recap: true, nearbyDigest: false },
  appleMusic: false,
};

const emptyDraft = (visibility: Visibility): Draft => ({
  artist: "",
  venue: "",
  city: "",
  date: null,
  supportActs: "",
  media: [],
  rating: 0,
  note: "",
  visibility,
  voiceMemo: null,
});

type JournalContextValue = {
  entries: Entry[];
  draft: Draft;
  profile: Profile;
  settings: Settings;
  // Ids of people you've added. Starts as everyone marked as a friend in the sample data.
  friends: string[];
  savedShows: string[];
  recentSearches: { label: string; kind: "artist" | "venue" | "date" }[];
  offline: boolean;
  denied: Permission[];
  diaryFilter: DiaryFilter;
  // False until someone taps a welcome button. A page reload resets it, which sends the demo back to welcome.
  started: boolean;
  updateProfile: (changes: Partial<Profile>) => void;
  startNewAccount: () => void;
  loadSampleAccount: () => void;
  signOut: () => void;
  startDraft: (prefill?: Partial<Draft>) => void;
  updateDraft: (changes: Partial<Draft>) => void;
  saveDraft: () => string;
  updateEntry: (id: string, changes: Partial<Entry>) => void;
  deleteEntry: (id: string) => void;
  updateSettings: (changes: Partial<Settings>) => void;
  toggleFriend: (id: string) => void;
  toggleSavedShow: (id: string) => void;
  addRecentSearch: (label: string, kind: "artist" | "venue" | "date") => void;
  clearRecentSearches: () => void;
  setOffline: (offline: boolean) => void;
  setDenied: (permission: Permission, denied: boolean) => void;
  setDiaryFilter: (filter: DiaryFilter) => void;
};

const JournalContext = createContext<JournalContextValue | null>(null);

export function JournalProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState(emptyDraft("private"));
  const [friends, setFriends] = useState<string[]>([]);
  const [savedShows, setSavedShows] = useState<string[]>(["clairo-wiltern-2"]);
  const [recentSearches, setRecentSearches] = useState<JournalContextValue["recentSearches"]>([]);
  const [offline, setOffline] = useState(false);
  const [denied, setDeniedList] = useState<Permission[]>([]);
  const [started, setStarted] = useState(false);
  const [diaryFilter, setDiaryFilter] = useState(NO_FILTER);

  const value = useMemo<JournalContextValue>(
    () => ({
      // Newest first.
      entries: [...entries].sort((a, b) => b.date.localeCompare(a.date)),
      draft,
      profile,
      settings,
      friends,
      savedShows,
      recentSearches,
      offline,
      denied,
      diaryFilter,
      started,
      updateProfile: (changes) => setProfile((current) => ({ ...current, ...changes })),
      startNewAccount: () => {
        setStarted(true);
        setEntries([]);
        setFriends([]);
        setRecentSearches([]);
        setProfile(EMPTY_PROFILE);
      },
      loadSampleAccount: () => {
        setStarted(true);
        setEntries(SAMPLE_ENTRIES);
        setFriends(PEOPLE.filter((person) => person.friend).map((person) => person.id));
        setRecentSearches([
          { label: "ryan beatty", kind: "artist" },
          { label: "the greek theater", kind: "venue" },
          { label: "sep 28", kind: "date" },
          { label: "laufey", kind: "artist" },
        ]);
        setProfile(SAMPLE_PROFILE);
      },
      signOut: () => {
        setStarted(false);
        setEntries([]);
        setProfile(EMPTY_PROFILE);
      },
      startDraft: (prefill) => setDraft({ ...emptyDraft(settings.defaultVisibility), ...prefill }),
      updateDraft: (changes) => setDraft((current) => ({ ...current, ...changes })),
      saveDraft: () => {
        const id = `entry-${Date.now()}`;
        const saved: Entry = {
          id,
          artist: draft.artist.trim(),
          venue: draft.venue.trim(),
          city: draft.city.trim(),
          date: toDateString(draft.date ?? new Date()),
          rating: draft.rating,
          note: draft.note.trim(),
          voiceMemo: draft.voiceMemo,
          visibility: draft.visibility,
          media: draft.media,
          favorite: false,
          setlist: null,
        };
        setEntries((current) => [saved, ...current]);
        return id;
      },
      updateEntry: (id, changes) => setEntries((current) => current.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry))),
      deleteEntry: (id) => setEntries((current) => current.filter((entry) => entry.id !== id)),
      updateSettings: (changes) => setSettings((current) => ({ ...current, ...changes })),
      toggleFriend: (id) => setFriends((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id])),
      toggleSavedShow: (id) => setSavedShows((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id])),
      addRecentSearch: (label, kind) =>
        setRecentSearches((current) => [{ label, kind }, ...current.filter((item) => item.label !== label)].slice(0, 6)),
      clearRecentSearches: () => setRecentSearches([]),
      setOffline,
      setDenied: (permission, isDenied) =>
        setDeniedList((current) => (isDenied ? [...new Set([...current, permission])] : current.filter((other) => other !== permission))),
      setDiaryFilter,
    }),
    [entries, draft, profile, settings, friends, savedShows, recentSearches, offline, denied, diaryFilter, started],
  );

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const value = useContext(JournalContext);
  if (!value) throw new Error("useJournal must be used inside JournalProvider");
  return value;
}

export const findEntry = (entries: Entry[], id: string) => entries.find((entry) => entry.id === id);
