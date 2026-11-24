import { Fragment, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Group, ICONS, IconButton, OfflineLine, Row, Screen, Segmented, Sheet, ShowRow } from "../components/bridge";
import { EntryCard } from "../components/EntryCard";
import { PermissionSheet } from "../components/PermissionSheet";
import { PrimaryButton } from "../components/ui";
import { POSTS, SHOWS, TODAY } from "../lib/data";
import { formatMonth, parseDate } from "../lib/format";
import { useJournal } from "../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../lib/theme";

type Segment = "friends" | "shows";
const RANGES = [
  { days: 7, label: "this week" },
  { days: 30, label: "next 30 days" },
  { days: 90, label: "next 3 months" },
];

const daysFromToday = (date: string) => Math.round((parseDate(date).getTime() - parseDate(TODAY).getTime()) / 86400000);

// 6 · discover: 6.3 shows (default), 6.2 friends feed, 6.2b feed empty.
export default function DiscoverScreen() {
  const { friends, offline, denied } = useJournal();
  const [segment, setSegment] = useState<Segment>("shows");
  const [range, setRange] = useState(RANGES[1]);
  const [rangeSheet, setRangeSheet] = useState(false);
  const [permission, setPermission] = useState<"location" | null>(null);
  const locationOff = denied.includes("location");

  const feed = POSTS.filter((post) => friends.includes(post.personId));
  const shows = SHOWS.filter((show) => {
    const days = daysFromToday(show.date);
    return days >= 0 && days <= range.days;
  });
  const groups: { label: string; shows: typeof shows }[] = [];
  for (const show of shows) {
    const label = daysFromToday(show.date) <= 7 ? "this week" : formatMonth(show.date).split(" ")[0];
    if (groups[groups.length - 1]?.label !== label) groups.push({ label, shows: [] });
    groups[groups.length - 1].shows.push(show);
  }

  return (
    <Screen tab="social" contentStyle={styles.body}>
      <Text style={type.displayTitle}>discover</Text>
      <Segmented
        options={[
          { value: "friends", label: "friends" },
          { value: "shows", label: "shows" },
        ]}
        value={segment}
        onChange={setSegment}
      />

      {segment === "shows" ? (
        <>
          <View style={styles.context}>
            {locationOff ? (
              <Pressable accessibilityRole="button" onPress={() => setPermission("location")} style={styles.flex}>
                <Text style={type.monoMeta}>location is off · showing los angeles</Text>
              </Pressable>
            ) : (
              <Text style={[type.monoMeta, styles.flex]}>los angeles · {range.label}</Text>
            )}
            <IconButton icon={ICONS.filter} label="Filter shows" onPress={() => setRangeSheet(true)} />
          </View>
          {offline ? <OfflineLine text="offline · showing your last saved list" /> : null}
          <View>
            {groups.map((group, index) => (
              <Fragment key={group.label}>
                <Text style={[type.monoSection, styles.groupLabel, index > 0 && styles.groupGap]}>{group.label}</Text>
                {group.shows.map((show) => (
                  <ShowRow key={show.id} show={show} />
                ))}
              </Fragment>
            ))}
          </View>
        </>
      ) : feed.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[type.headingCard, styles.center]}>nothing here yet.</Text>
          <Text style={[type.bodyDefault, styles.secondary, styles.center]}>add a friend and the shows they log land here.</Text>
          <View style={styles.emptyButton}>
            <PrimaryButton label="find friends" onPress={() => router.push("/you/friends")} />
          </View>
        </View>
      ) : (
        <View style={styles.feed}>
          {offline ? <OfflineLine text="offline · showing your last saved feed" /> : null}
          {feed.map((post) => (
            <EntryCard key={post.id} post={post} />
          ))}
        </View>
      )}

      <Sheet visible={rangeSheet} onClose={() => setRangeSheet(false)}>
        <View style={styles.sheet}>
          <Text style={type.bodyRow}>show me</Text>
          <Group>
            {RANGES.map((option, index) => (
              <Row
                key={option.days}
                label={option.label}
                checked={option.days === range.days}
                chevron={false}
                last={index === RANGES.length - 1}
                onPress={() => {
                  setRange(option);
                  setRangeSheet(false);
                }}
              />
            ))}
          </Group>
        </View>
      </Sheet>
      <PermissionSheet permission={permission} onClose={() => setPermission(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  secondary: { color: bridge.labelSecondary },
  center: { textAlign: "center" },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 6, paddingBottom: 24, gap: 16 },
  context: { flexDirection: "row", alignItems: "center" },
  groupLabel: { paddingTop: 4 },
  groupGap: { marginTop: 24 },
  feed: { gap: 16, paddingTop: 8 },
  empty: { alignItems: "center", gap: 8, paddingTop: 180, paddingHorizontal: 20 },
  emptyButton: { paddingTop: 16 },
  sheet: { gap: 16, paddingBottom: 8 },
});
