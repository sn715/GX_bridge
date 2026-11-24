import { Fragment } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { DiaryRow, ICONS, IconButton, openLogShow, Screen } from "../components/bridge";
import { PrimaryButton } from "../components/ui";
import { Entry } from "../lib/data";
import { formatMonth, formatShort } from "../lib/format";
import { NO_FILTER, useJournal } from "../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../lib/theme";

// 2.1 diary and 2.1b empty: every show you've logged, newest first, grouped by month.
export default function DiaryScreen() {
  const { entries, diaryFilter } = useJournal();
  const filtered = entries.filter(
    (entry) =>
      (!diaryFilter.year || entry.date.startsWith(diaryFilter.year)) &&
      (!diaryFilter.artist || entry.artist === diaryFilter.artist) &&
      (!diaryFilter.venue || entry.venue === diaryFilter.venue) &&
      (!diaryFilter.favoritesOnly || entry.favorite) &&
      (!diaryFilter.hasMedia || entry.media.length > 0),
  );
  const filtering = JSON.stringify(diaryFilter) !== JSON.stringify(NO_FILTER);

  const months: { month: string; entries: Entry[] }[] = [];
  for (const entry of filtered) {
    const month = formatMonth(entry.date);
    if (months[months.length - 1]?.month !== month) months.push({ month, entries: [] });
    months[months.length - 1].entries.push(entry);
  }

  return (
    // The diary is part of "you", so the profile tab stays lit (2.1).
    <Screen tab="profile" scroll={entries.length > 0} contentStyle={styles.content}>
      <View style={styles.titleRow}>
        <Text style={[type.displayTitle, styles.flex]}>diary</Text>
        {entries.length > 0 ? (
          // Not in the frames: 2.2 filter sheet needs somewhere to open from.
          <IconButton icon={ICONS.filter} label={filtering ? "Filter, on" : "Filter"} onPress={() => router.push("/diary-filter")} />
        ) : null}
        <IconButton icon={ICONS.plus22} size={22} label="Log a show" onPress={openLogShow} />
      </View>

      {entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[type.headingCard, styles.center]}>nothing logged yet.</Text>
          <Text style={[type.bodyRow, styles.secondary, styles.center]}>add the last show you went to.</Text>
          <View style={styles.emptyButton}>
            <PrimaryButton label="log a show" onPress={openLogShow} />
          </View>
        </View>
      ) : (
        <>
          <View style={styles.gap} />
          {filtering ? (
            <Text style={[type.monoMeta, styles.filterLine]}>
              {filtered.length} of {entries.length} shows ·{" "}
              <Text style={styles.primary} onPress={() => router.push("/diary-filter")}>
                change filter
              </Text>
            </Text>
          ) : null}
          {months.map(({ month, entries: monthEntries }) => (
            <Fragment key={month}>
              <Text style={[type.bodyHelper, styles.month]}>{month}</Text>
              {monthEntries.map((entry) => (
                <DiaryRow
                  key={entry.id}
                  title={entry.artist}
                  meta={`${entry.venue} · ${formatShort(entry.date)}`}
                  photo={entry.media[0]?.photo ?? null}
                  onPress={() => router.push(`/entry/${entry.id}`)}
                />
              ))}
            </Fragment>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 6, paddingBottom: 12 },
  flex: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  gap: { height: 10 },
  month: { paddingTop: 14, paddingBottom: 4 },
  filterLine: { paddingTop: 4 },
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  center: { textAlign: "center", width: 300 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, paddingBottom: 40 },
  emptyButton: { paddingTop: 14 },
});
