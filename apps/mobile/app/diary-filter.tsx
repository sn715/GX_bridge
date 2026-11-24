import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { ICONS, SheetScreen } from "../components/bridge";
import { PrimaryButton } from "../components/ui";
import { DiaryFilter, NO_FILTER, useJournal } from "../lib/journal";
import { bridge, type } from "../lib/theme";

// Each row steps through its options on tap: all → each value → back to all.
const next = <T,>(options: T[], current: T) => options[(options.indexOf(current) + 1) % options.length];

// 2.2 filter sheet for the diary.
export default function DiaryFilterSheet() {
  const { entries, diaryFilter, setDiaryFilter } = useJournal();
  const [filter, setFilter] = useState<DiaryFilter>(diaryFilter);
  const years = [null, ...new Set(entries.map((entry) => entry.date.slice(0, 4)))];
  const artists = [null, ...new Set(entries.map((entry) => entry.artist))];
  const venues = [null, ...new Set(entries.map((entry) => entry.venue))];

  const rows = [
    { label: "year", value: filter.year ?? "all", onPress: () => setFilter({ ...filter, year: next(years, filter.year) }) },
    { label: "artist", value: filter.artist ?? "any", onPress: () => setFilter({ ...filter, artist: next(artists, filter.artist) }) },
    { label: "venue", value: filter.venue ?? "any", onPress: () => setFilter({ ...filter, venue: next(venues, filter.venue) }) },
    { label: "favorites only", value: filter.favoritesOnly ? "on" : "off", onPress: () => setFilter({ ...filter, favoritesOnly: !filter.favoritesOnly }) },
    { label: "includes media", value: filter.hasMedia ? "on" : "off", onPress: () => setFilter({ ...filter, hasMedia: !filter.hasMedia }) },
  ];

  return (
    <SheetScreen>
      <Text style={type.bodyRow}>filter</Text>
      <View style={styles.gap} />
      {rows.map((row) => (
        <Pressable key={row.label} accessibilityRole="button" accessibilityLabel={`${row.label}, ${row.value}`} onPress={row.onPress} style={styles.row}>
          <Text style={[type.bodyRow, styles.flex]}>{row.label}</Text>
          <Text style={[type.bodyRow, styles.value]} numberOfLines={1}>
            {row.value}
          </Text>
          <Image source={ICONS.chevronRightSmall} style={styles.chevron} />
        </Pressable>
      ))}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="reset"
          onPress={() => {
            setDiaryFilter(NO_FILTER);
            router.back();
          }}
          style={styles.reset}
        >
          <Text style={type.bodyRow}>reset</Text>
        </Pressable>
        <View style={styles.flex}>
          <PrimaryButton
            label="apply"
            fill
            onPress={() => {
              setDiaryFilter(filter);
              router.back();
            }}
          />
        </View>
      </View>
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { height: 10 },
  row: { paddingVertical: 13, flexDirection: "row", alignItems: "center", gap: 8 },
  value: { color: bridge.labelSecondary, maxWidth: 180 },
  chevron: { width: 17, height: 17 },
  actions: { flexDirection: "row", gap: 10, paddingTop: 14 },
  reset: { flex: 1, height: 52, borderRadius: 999, borderWidth: 1, borderColor: bridge.borderStrong, alignItems: "center", justifyContent: "center" },
});
