import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { Screen, Title, TopBar } from "../../../components/bridge";
import { formatShort } from "../../../lib/format";
import { findEntry, useJournal } from "../../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

// entry 06 · setlist.
export default function SetlistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries } = useJournal();
  const entry = findEntry(entries, id);
  if (!entry?.setlist) return <Screen header={<TopBar />}>{null}</Screen>;
  const { main, encore, fetched } = entry.setlist;

  return (
    <Screen header={<TopBar />} contentStyle={styles.body}>
      <Title>setlist</Title>
      <View style={styles.sections}>
        <Text style={type.monoLabel}>
          {entry.venue} · {formatShort(entry.date)}
        </Text>
        <Songs label="main set" songs={main} start={1} />
        {encore.length > 0 ? <Songs label="encore" songs={encore} start={main.length + 1} /> : null}
        <Text style={type.monoLabel}>from setlist.fm · fetched {fetched}</Text>
      </View>
    </Screen>
  );
}

function Songs({ label, songs, start }: { label: string; songs: string[]; start: number }) {
  return (
    <View style={styles.group}>
      <Text style={type.monoLabel}>{label}</Text>
      <View style={styles.card}>
        {songs.map((song, index) => (
          <View key={song} style={[styles.row, index < songs.length - 1 && styles.divider]}>
            <Text style={[type.monoLabel, styles.number]}>{String(start + index).padStart(2, "0")}</Text>
            <Text style={type.bodyDefault}>{song}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 40 },
  sections: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 4, gap: 20 },
  group: { gap: 8 },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  row: { height: 48, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  number: { width: 18 },
});
