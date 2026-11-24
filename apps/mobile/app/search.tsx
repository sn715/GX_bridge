import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { DiaryRow, EmptyState, FilterChip, goBack, ICONS, Photo, Screen, SearchField, SectionLabel, ShowRow, SmallButton } from "../components/bridge";
import { EntryCard } from "../components/EntryCard";
import { IMAGES, PhotoSource, SHOWS, VENUES } from "../lib/data";
import { formatLong, formatWeekday, formatWithYear, plural } from "../lib/format";
import { useJournal } from "../lib/journal";
import { search } from "../lib/search";
import { bridge, BRIDGE_MARGIN, type } from "../lib/theme";

type Chip = "all" | "artists" | "venues" | "shows" | "posts";
const CHIPS: Chip[] = ["all", "artists", "venues", "shows", "posts"];
const NEAR_MILES = 50;

// 2.3 search: idle (recents), typing (live suggestions, max 6), results (all, or one chip), venue match, date match, nothing found.
export default function SearchScreen() {
  const { entries, recentSearches, addRecentSearch, clearRecentSearches, offline } = useJournal();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [chip, setChip] = useState<Chip>("all");

  const results = search(query, entries);
  const photoFor = (artist: string): PhotoSource | null => entries.find((entry) => entry.artist === artist && entry.media.length)?.media[0].photo ?? null;
  const seenCount = (artist: string) => entries.filter((entry) => entry.artist === artist).length;

  const change = (text: string) => {
    setQuery(text);
    setSubmitted(false);
    setChip("all");
  };
  const submit = (text = query) => {
    if (!text.trim()) return;
    setQuery(text);
    setSubmitted(true);
    const kind = results.date ? "date" : results.venues.length && !results.artists.length ? "venue" : "artist";
    addRecentSearch(text.trim().toLowerCase(), kind);
  };
  const openArtist = (artist: string) => {
    addRecentSearch(artist.toLowerCase(), "artist");
    router.push(`/artist/${encodeURIComponent(artist)}`);
  };
  const openVenue = (venue: string) => {
    addRecentSearch(venue, "venue");
    router.push(`/venue/${encodeURIComponent(venue)}`);
  };

  return (
    <Screen tab="search" scroll={false}>
      <View style={styles.top}>
        <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={styles.back}>
          <Image source={ICONS.back} style={styles.icon24} />
        </Pressable>
        <SearchField value={query} onChangeText={change} placeholder="artist, venue or date" autoFocus onSubmit={() => submit()} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {!query.trim() ? (
          // 2.3a idle
          <>
            <Text style={[type.monoMeta, styles.tertiary]}>search an artist, a venue or a date. try ryan beatty, the greek or sep 28.</Text>
            {recentSearches.length > 0 ? (
              <>
                <SectionLabel label="recent" action="clear" onAction={clearRecentSearches} />
                <View>
                  {recentSearches.map((recent) => (
                    <Pressable key={recent.label} accessibilityRole="button" onPress={() => submit(recent.label)} style={styles.recent}>
                      <Text style={[type.bodyDefault, styles.flex]}>{recent.label}</Text>
                      <Text style={[type.monoLabel, styles.tertiary]}>{recent.kind}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}
          </>
        ) : !submitted ? (
          // 2.3b typing: live suggestions, grouped, at most 6.
          <Suggestions
            query={query}
            artists={results.artists.slice(0, 3)}
            venues={results.venues.slice(0, 2)}
            shows={[
              ...results.upcoming.map((show) => ({ key: show.id, title: show.artist, meta: `${show.venue} · ${formatWeekday(show.date)}`, label: "upcoming", photo: photoFor(show.artist), onPress: () => router.push(`/show/${show.id}`) })),
              ...results.past.map((entry) => ({ key: entry.id, title: entry.artist, meta: `${entry.venue} · ${formatWithYear(entry.date)}`, label: "past", photo: entry.media[0]?.photo ?? null, onPress: () => router.push(`/entry/${entry.id}`) })),
            ].slice(0, Math.max(0, 6 - results.artists.slice(0, 3).length - results.venues.slice(0, 2).length))}
            photoFor={photoFor}
            seenCount={seenCount}
            onArtist={openArtist}
            onVenue={openVenue}
            onSeeAll={() => submit()}
          />
        ) : results.total === 0 && !(results.date && SHOWS.some((show) => show.date === results.date)) ? (
          // 2.3g nothing found
          <EmptyState title="nothing found" body="small shows often aren't listed. check the spelling, or try the venue or the date on its own." style={styles.nothing}>
            <SmallButton label="log it yourself" onPress={() => router.push({ pathname: "/log/manual", params: { artist: query.trim() } })} />
          </EmptyState>
        ) : (
          <Results
            results={results}
            chip={chip}
            setChip={setChip}
            offline={offline}
            photoFor={photoFor}
            seenCount={seenCount}
            entriesAtVenue={(venue) => entries.filter((entry) => entry.venue === venue)}
            onArtist={openArtist}
            onVenue={openVenue}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

// Matched part in primary, the rest in secondary, like 2.3b.
function Highlight({ text, query }: { text: string; query: string }) {
  const start = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (start < 0) return <Text style={type.bodyDefault}>{text}</Text>;
  const end = start + query.trim().length;
  return (
    <Text style={[type.bodyDefault, styles.secondary]} numberOfLines={1}>
      {text.slice(0, start)}
      <Text style={styles.primary}>{text.slice(start, end)}</Text>
      {text.slice(end)}
    </Text>
  );
}

function SuggestionRow({ title, query, meta, label, photo, onPress }: { title: string; query: string; meta?: string; label: string; photo: PhotoSource | null; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${label}`} onPress={onPress} style={styles.suggestion}>
      <Photo source={photo} radius={6} style={[styles.thumb, !photo && styles.thumbEmpty]} />
      <View style={styles.flex}>
        <Highlight text={title} query={query} />
        {meta ? (
          <Text style={type.monoMeta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
      <Text style={[type.monoLabel, styles.tertiary]}>{label}</Text>
    </Pressable>
  );
}

function Suggestions(props: {
  query: string;
  artists: string[];
  venues: typeof VENUES;
  shows: { key: string; title: string; meta: string; label: string; photo: PhotoSource | null; onPress: () => void }[];
  photoFor: (artist: string) => PhotoSource | null;
  seenCount: (artist: string) => number;
  onArtist: (artist: string) => void;
  onVenue: (venue: string) => void;
  onSeeAll: () => void;
}) {
  const { query, artists, venues, shows } = props;
  return (
    <>
      {artists.length > 0 && (
        <>
          <SectionLabel label="artists" />
          <View>
            {artists.map((artist) => (
              <SuggestionRow
                key={artist}
                title={artist}
                query={query}
                meta={props.seenCount(artist) ? `seen ${plural(props.seenCount(artist), "time")}` : undefined}
                label="artist"
                photo={props.photoFor(artist)}
                onPress={() => props.onArtist(artist)}
              />
            ))}
          </View>
        </>
      )}
      {venues.length > 0 && (
        <>
          <SectionLabel label="venues" />
          <View>
            {venues.map((venue) => (
              <SuggestionRow key={venue.name} title={venue.name} query={query} meta={`${venue.city} · ${venue.distance}`} label="venue" photo={null} onPress={() => props.onVenue(venue.name)} />
            ))}
          </View>
        </>
      )}
      {shows.length > 0 && (
        <>
          <SectionLabel label="shows" />
          <View>
            {shows.map((show) => (
              <SuggestionRow key={show.key} title={show.title} query={query} meta={show.meta} label={show.label} photo={show.photo} onPress={show.onPress} />
            ))}
          </View>
        </>
      )}
      <Pressable accessibilityRole="button" onPress={props.onSeeAll} style={styles.seeAll}>
        <Text style={type.bodyDefault}>see all results for "{query.trim()}"</Text>
        <Image source={ICONS.chevronRight} style={styles.icon24} />
      </Pressable>
    </>
  );
}

function Results(props: {
  results: ReturnType<typeof search>;
  chip: Chip;
  setChip: (chip: Chip) => void;
  offline: boolean;
  photoFor: (artist: string) => PhotoSource | null;
  seenCount: (artist: string) => number;
  entriesAtVenue: (venue: string) => ReturnType<typeof search>["past"];
  onArtist: (artist: string) => void;
  onVenue: (venue: string) => void;
}) {
  const { results, chip, setChip } = props;
  const show = (kind: Chip) => chip === "all" || chip === kind;
  const venue = results.venues[0];
  const dateShows = results.date ? SHOWS.filter((item) => item.date === results.date) : [];
  const isDate = dateShows.length > 0 && results.artists.length === 0;
  const near = dateShows.filter((item) => parseFloat(item.distance) < NEAR_MILES);
  const further = dateShows.filter((item) => parseFloat(item.distance) >= NEAR_MILES);
  const showCount = results.upcoming.length + results.past.length;

  const countLine = isDate
    ? `${plural(dateShows.length, "show")} that night`
    : chip === "shows"
      ? `${plural(showCount, "show")} · ${results.query}`
      : chip === "all"
        ? plural(results.total, "result")
        : chip === "artists"
          ? plural(results.artists.length, "artist")
          : chip === "venues"
            ? plural(results.venues.length, "venue")
            : plural(results.posts.length, "post");

  return (
    <>
      {isDate ? (
        // 2.3f: the date is read back so a wrong guess is easy to spot.
        <View style={styles.dateLine}>
          <Text style={[type.monoLabel, styles.tertiary]}>date</Text>
          <Text style={[type.monoMeta, styles.primary, styles.flex]}>{formatLong(results.date!)} · near you</Text>
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipScroll}>
        {CHIPS.map((item) => (
          <FilterChip key={item} label={item} on={chip === item || (isDate && chip === "all" && item === "shows")} onPress={() => setChip(item)} />
        ))}
      </ScrollView>
      <Text style={[type.monoMeta, styles.tertiary]}>{countLine}</Text>

      {isDate ? (
        <>
          {near.length > 0 && (
            <>
              <SectionLabel label={`near you · ${near.length}`} style={styles.sectionPad} />
              <View>
                {near.map((item) => (
                  <ShowRow key={item.id} show={item} />
                ))}
              </View>
            </>
          )}
          {further.length > 0 && (
            <>
              <SectionLabel label={`further out · ${further.length}`} style={styles.sectionPad} />
              <View>
                {further.map((item) => (
                  <ShowRow key={item.id} show={item} />
                ))}
              </View>
            </>
          )}
        </>
      ) : (
        <>
          {show("venues") && venue && (
            // 2.3e venue match: the venue first, then what's on there and your nights there.
            <>
              <SectionLabel label={`venues · ${results.venues.length}`} style={styles.sectionPad} />
              <View>
                {results.venues.map((item) => {
                  const been = props.entriesAtVenue(item.name);
                  return (
                    <DiaryRow
                      key={item.name}
                      title={item.name}
                      meta={`${item.city} · ${item.distance}${been.length ? ` · been ${plural(been.length, "time")}` : ""}`}
                      photo={been.find((entry) => entry.media.length)?.media[0].photo ?? { image: IMAGES.stage }}
                      onPress={() => props.onVenue(item.name)}
                    />
                  );
                })}
              </View>
            </>
          )}
          {show("artists") && results.artists.length > 0 && (
            <>
              <SectionLabel label={`artists · ${results.artists.length}`} action={chip === "all" && results.artists.length > 1 ? "see all" : undefined} onAction={() => setChip("artists")} style={styles.sectionPad} />
              <View>
                {results.artists.map((artist) => (
                  <DiaryRow
                    key={artist}
                    title={artist}
                    meta={props.seenCount(artist) ? `artist · seen ${plural(props.seenCount(artist), "time")}` : undefined}
                    photo={props.photoFor(artist)}
                    onPress={() => props.onArtist(artist)}
                  />
                ))}
              </View>
            </>
          )}
          {show("shows") && showCount > 0 && (
            <>
              {chip === "shows" || venue ? (
                <>
                  {results.upcoming.length > 0 && (
                    <>
                      <SectionLabel label={`${venue ? "upcoming here" : "upcoming"} · ${results.upcoming.length}`} style={styles.sectionPad} />
                      <View>
                        {results.upcoming.map((item) => (
                          <ShowRow key={item.id} show={item} />
                        ))}
                      </View>
                    </>
                  )}
                  {results.past.length > 0 && (
                    <>
                      <SectionLabel label={`${venue ? "your entries here" : "past"} · ${results.past.length}`} style={styles.sectionPad} />
                      <View>
                        {results.past.map((entry) => (
                          <DiaryRow
                            key={entry.id}
                            title={entry.artist}
                            meta={venue ? formatWithYear(entry.date) : `${entry.venue} · ${formatWithYear(entry.date)} · logged`}
                            photo={entry.media[0]?.photo ?? null}
                            onPress={() => router.push(`/entry/${entry.id}`)}
                          />
                        ))}
                      </View>
                    </>
                  )}
                </>
              ) : (
                <>
                  <SectionLabel label={`shows · ${showCount}`} action={showCount > 2 ? "see all" : undefined} onAction={() => setChip("shows")} style={styles.sectionPad} />
                  <View>
                    {results.upcoming.slice(0, 1).map((item) => (
                      <ShowRow key={item.id} show={item} />
                    ))}
                    {results.past.slice(0, 1).map((entry) => (
                      <DiaryRow
                        key={entry.id}
                        title={entry.artist}
                        meta={`${entry.venue} · ${formatWithYear(entry.date)} · logged`}
                        photo={entry.media[0]?.photo ?? null}
                        onPress={() => router.push(`/entry/${entry.id}`)}
                      />
                    ))}
                  </View>
                </>
              )}
            </>
          )}
          {show("posts") && results.posts.length > 0 && (
            <>
              <SectionLabel label={`posts from others · ${results.posts.length}`} action={chip === "all" && results.posts.length > 1 ? "see all" : undefined} onAction={() => setChip("posts")} style={styles.sectionPad} />
              <View style={styles.posts}>
                {(chip === "all" ? results.posts.slice(0, 1) : results.posts).map((post) => (
                  <EntryCard key={post.id} post={post} />
                ))}
              </View>
            </>
          )}
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  tertiary: { color: bridge.labelTertiary },
  icon24: { width: 24, height: 24 },
  top: { paddingTop: 6, paddingHorizontal: BRIDGE_MARGIN, gap: 16 },
  back: { width: 44, height: 44, justifyContent: "center" },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 16, paddingBottom: 24, gap: 16 },
  recent: { paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: bridge.separator },
  suggestion: { paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: bridge.separator },
  thumb: { width: 40, height: 40 },
  thumbEmpty: { backgroundColor: bridge.bgRaised },
  seeAll: { paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chipScroll: { marginHorizontal: -BRIDGE_MARGIN, flexGrow: 0 },
  chips: { paddingHorizontal: BRIDGE_MARGIN, gap: 8 },
  sectionPad: { paddingTop: 8 },
  dateLine: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: bridge.separator,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  posts: { gap: 16 },
  nothing: { paddingTop: 140 },
});
