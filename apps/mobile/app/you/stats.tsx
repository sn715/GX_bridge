import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { Screen, Segmented, TopBar } from "../../components/bridge";
import { formatShort, monthLetter, monthName, plural } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { yearStats } from "../../lib/stats";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const CURRENT_MONTH = 10; // november, from the demo's today
const BAR_MAX = 108;

// 7.4 stats. Top artists and venues live here so the profile stays short.
export default function StatsScreen() {
  const params = useLocalSearchParams<{ year?: string }>();
  const { entries } = useJournal();
  const years = [...new Set(entries.map((entry) => entry.date.slice(0, 4)))].slice(0, 2);
  const [year, setYear] = useState<string>(params.year ?? "all");
  const stats = yearStats(entries, year === "all" ? null : year);
  const peak = Math.max(...stats.perMonth, 1);

  return (
    <Screen tab="profile" header={<TopBar />} contentStyle={styles.body}>
      <View style={styles.titleBlock}>
        <Text style={type.displayTitle}>stats</Text>
        <Segmented size="small" value={year} onChange={setYear} options={[{ value: "all", label: "all" }, ...years.map((item) => ({ value: item, label: item }))]} />
      </View>

      <View style={styles.strip}>
        {[
          [stats.shows, "shows"],
          [stats.venues, "venues"],
          [stats.artists, "artists"],
          [stats.cities, "cities"],
        ].map(([value, label]) => (
          <View key={label} style={styles.stat}>
            <Text style={type.headingStat}>{value}</Text>
            <Text style={type.monoLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Section label="shows per month">
        <View style={styles.chart} accessibilityLabel={stats.perMonth.map((value, month) => `${monthName(month)} ${value}`).join(", ")}>
          {stats.perMonth.map((value, month) => (
            <View key={month} style={styles.month}>
              <Text style={[type.monoLabel, styles.center]}>{value || ""}</Text>
              <View style={[styles.bar, { height: value ? (value / peak) * BAR_MAX : 2 }]} />
              {/* The current month is marked in the axis, not with colour. */}
              <Text style={[type.monoLabel, styles.center, month === CURRENT_MONTH && styles.currentMonth]}>{monthLetter(month)}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Ranked label="artists" rows={stats.topArtists} />
      <Ranked label="venues" rows={stats.topVenues} />
      <Ranked label="cities" rows={stats.topCities} />

      {stats.first ? (
        <Section label="firsts">
          <View style={styles.card}>
            <View style={[styles.firstRow, styles.divider]}>
              <Text style={type.bodyRow}>first show logged</Text>
              <Text style={type.monoMeta}>
                {stats.first.artist} · {stats.first.venue} · {formatShort(stats.first.date)}
              </Text>
            </View>
            <View style={styles.firstRow}>
              <Text style={type.bodyRow}>most in one month</Text>
              <Text style={type.monoMeta}>
                {monthName(stats.busiest.month)} · {plural(stats.busiest.count, "show")}
              </Text>
            </View>
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={type.monoSection}>{label}</Text>
      {children}
    </View>
  );
}

function Ranked({ label, rows }: { label: string; rows: [string, number][] }) {
  if (!rows.length) return null;
  return (
    <Section label={label}>
      <View style={styles.card}>
        {rows.map(([name, value], index) => (
          <View key={name} style={[styles.rankRow, index < rows.length - 1 && styles.divider]}>
            <Text style={[type.monoMeta, styles.rank]}>{index + 1}</Text>
            <Text style={[type.bodyRow, styles.flex]} numberOfLines={1}>
              {name}
            </Text>
            <Text style={type.monoMeta}>{plural(value, "show")}</Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 32, gap: 40 },
  titleBlock: { gap: 16 },
  strip: { padding: 16, borderRadius: 8, backgroundColor: bridge.bgSurface, flexDirection: "row", gap: 8 },
  stat: { flex: 1 },
  section: { gap: 8 },
  chart: { height: 160, flexDirection: "row", alignItems: "flex-end", gap: 6 },
  month: { flex: 1, alignItems: "stretch", justifyContent: "flex-end", gap: 6 },
  bar: { borderRadius: 2, backgroundColor: bridge.labelSecondary },
  currentMonth: { color: bridge.labelPrimary, textDecorationLine: "underline" },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  rankRow: { height: 52, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  rank: { width: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  firstRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 2 },
});
