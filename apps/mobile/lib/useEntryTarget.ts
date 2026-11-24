import { Visibility } from "./data";
import { toDateString } from "./format";
import { findEntry, useJournal } from "./journal";

type Fields = { note: string; rating: number; visibility: Visibility; voiceMemo: number | null };

// Notes, voice memo and visibility work on a saved entry or, with id "draft", on the show being logged.
export function useEntryTarget(id: string) {
  const { draft, updateDraft, entries, updateEntry } = useJournal();
  if (id === "draft") {
    return {
      found: true,
      isDraft: true,
      artist: draft.artist,
      venue: draft.venue,
      date: draft.date ? toDateString(draft.date) : null,
      note: draft.note,
      rating: draft.rating,
      visibility: draft.visibility,
      voiceMemo: draft.voiceMemo,
      update: (changes: Partial<Fields>) => updateDraft(changes),
    };
  }
  const entry = findEntry(entries, id);
  return {
    found: !!entry,
    isDraft: false,
    artist: entry?.artist ?? "",
    venue: entry?.venue ?? "",
    date: entry?.date ?? null,
    note: entry?.note ?? "",
    rating: entry?.rating ?? 0,
    visibility: entry?.visibility ?? ("private" as Visibility),
    voiceMemo: entry?.voiceMemo ?? null,
    update: (changes: Partial<Fields>) => entry && updateEntry(entry.id, changes),
  };
}
