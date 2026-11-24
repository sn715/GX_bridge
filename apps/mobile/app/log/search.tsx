import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { EmptyState, goBack, ICONS, Screen, SearchField, SmallButton, TextAction } from "../../components/bridge";
import { PAST_SHOWS, SHOWS } from "../../lib/data";
import { formatShort, parseDate } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// add 02 search and add 03 nothing found. Past shows log straight away; upcoming ones open their show page.
export default function LogSearchScreen() {
  const { startDraft, offline } = useJournal();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const match = (artist: string, venue: string) => !q || artist.toLowerCase().includes(q) || venue.includes(q);
  const past = q ? PAST_SHOWS.filter((show) => match(show.artist, show.venue)) : [];
  const upcoming = q ? SHOWS.filter((show) => match(show.artist, show.venue)).slice(0, 3) : [];

  const manual = () => {
    startDraft({ artist: query.trim() });
    router.replace("/log/manual");
  };

  return (
    <Screen scroll={false}>
      <View style={styles.top}>
        <TextAction label="cancel" muted onPress={goBack} />
        <SearchField value={query} onChangeText={setQuery} placeholder="artist or venue" autoFocus />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        {offline ? (
          // 10.1: show search needs a connection, so it falls back to adding by hand.
          <EmptyState title="you're offline" body="show search needs a connection. you can still add it yourself." style={styles.empty}>
            <SmallButton label="add it manually" onPress={manual} />
          </EmptyState>
        ) : q && past.length === 0 && upcoming.length === 0 ? (
          <EmptyState title="nothing found" body="small shows often are not listed. you can still add it yourself." style={styles.empty}>
            <SmallButton label="add it manually" onPress={manual} />
          </EmptyState>
        ) : (
          <>
            {past.length > 0 && (
              <Section label="past shows">
                {past.map((show, index) => (
                  <ResultRow
                    key={show.id}
                    title={show.artist}
                    meta={`${show.venue} · ${show.city} · ${formatShort(show.date)}`}
                    last={index === past.length - 1}
                    onPress={() => {
                      startDraft({ artist: show.artist, venue: show.venue, city: show.city, date: parseDate(show.date) });
                      router.replace("/log/media");
                    }}
                  />
                ))}
              </Section>
            )}
            {upcoming.length > 0 && (
              <Section label="upcoming">
                {upcoming.map((show, index) => (
                  <ResultRow key={show.id} title={show.artist} meta={`${show.venue} · ${show.city} · ${formatShort(show.date)}`} last={index === upcoming.length - 1} onPress={() => router.push(`/show/${show.id}`)} />
                ))}
              </Section>
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={type.monoLabel}>{label}</Text>
        <View style={styles.rule} />
      </View>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ResultRow({ title, meta, last, onPress }: { title: string; meta: string; last: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${meta}`} onPress={onPress} style={[styles.row, !last && styles.divider]}>
      <View style={styles.flex}>
        <Text style={type.bodyRow}>{title}</Text>
        <Text style={type.monoLabel} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <Image source={ICONS.chevronRight20} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { paddingTop: 12, paddingHorizontal: BRIDGE_MARGIN, gap: 16 },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 20, paddingBottom: 24, gap: 24 },
  section: { gap: 12 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: bridge.separator },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  row: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  chevron: { width: 20, height: 20 },
  empty: { paddingTop: 40 },
});
