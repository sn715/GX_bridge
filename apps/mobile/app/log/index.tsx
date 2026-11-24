import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { ICONS, SheetScreen } from "../../components/bridge";
import { RECENTLY_NEAR } from "../../lib/data";
import { formatShort, parseDate } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { bridge, type } from "../../lib/theme";

// add 01 · start: the sheet the + tab and the diary's + open.
export default function LogStartSheet() {
  const { entries, startDraft } = useJournal();
  const recentLogged = entries.some((entry) => entry.artist === RECENTLY_NEAR.artist && entry.date === RECENTLY_NEAR.date);

  const options = [
    { title: "search for a show", sub: "by artist or venue", go: () => router.replace("/log/search") },
    {
      title: "add it manually",
      sub: "for the small ones",
      go: () => {
        startDraft();
        router.replace("/log/manual");
      },
    },
    // Not designed yet: the demo reads the stub as the most recent show near you.
    { title: "scan a ticket", sub: "from a stub or an email", go: () => pick() },
  ];

  const pick = () => {
    startDraft({ artist: RECENTLY_NEAR.artist, venue: RECENTLY_NEAR.venue, city: RECENTLY_NEAR.city, date: parseDate(RECENTLY_NEAR.date) });
    router.replace("/log/media");
  };

  return (
    <SheetScreen>
      <Text style={[type.displayTitle, styles.title]}>log a show</Text>
      <View style={styles.card}>
        {options.map((option, index) => (
          <Pressable key={option.title} accessibilityRole="button" accessibilityLabel={option.title} onPress={option.go} style={[styles.option, index < options.length - 1 && styles.divider]}>
            <View style={styles.flex}>
              <Text style={type.bodyDefault}>{option.title}</Text>
              <Text style={type.monoLabel}>{option.sub}</Text>
            </View>
            <Image source={ICONS.chevronRight20} style={styles.chevron} />
          </Pressable>
        ))}
      </View>
      {!recentLogged ? (
        <>
          <View style={styles.recentHead}>
            <Text style={type.monoLabel}>recently near you</Text>
            <View style={styles.rule} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Log ${RECENTLY_NEAR.artist} at ${RECENTLY_NEAR.venue}`} onPress={pick} style={[styles.card, styles.option]}>
            <View style={styles.flex}>
              <Text style={type.bodyRow}>{RECENTLY_NEAR.artist}</Text>
              <Text style={type.monoLabel}>
                {RECENTLY_NEAR.venue} · {formatShort(RECENTLY_NEAR.date)}
              </Text>
            </View>
            <Image source={ICONS.plus} style={styles.plus} />
          </Pressable>
        </>
      ) : null}
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  title: { paddingBottom: 16 },
  card: { borderRadius: 8, backgroundColor: bridge.bgRaised, overflow: "hidden" },
  option: { minHeight: 66, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  chevron: { width: 20, height: 20 },
  plus: { width: 24, height: 24, opacity: 0.5 },
  recentHead: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 24, paddingBottom: 12 },
  rule: { flex: 1, height: 1, backgroundColor: bridge.separator },
});
