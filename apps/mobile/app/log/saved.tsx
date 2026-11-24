import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { goToDiary, ICONS } from "../../components/bridge";
import { PrimaryButton, TertiaryButton } from "../../components/ui";
import { formatShort } from "../../lib/format";
import { findEntry, useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// add 10 · saved.
export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries } = useJournal();
  const entry = findEntry(entries, id);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
      <View style={styles.center}>
        <View style={styles.check}>
          <Image source={ICONS.check} style={styles.icon} />
        </View>
        <Text style={type.displayTitle}>entry saved</Text>
        {entry ? (
          <Text style={type.monoLabel}>
            {entry.artist.toLowerCase()} · {entry.venue} · {formatShort(entry.date)}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <PrimaryButton
          label="done"
          fill
          onPress={() => {
            goToDiary();
            if (entry) router.push(`/entry/${entry.id}`);
          }}
        />
        <TertiaryButton label="add another" fill onPress={() => router.replace("/log")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: bridge.bgBase, paddingHorizontal: BRIDGE_MARGIN },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  check: { width: 60, height: 60, borderRadius: 30, borderWidth: 1.5, borderColor: bridge.labelPrimary, alignItems: "center", justifyContent: "center" },
  icon: { width: 24, height: 24 },
  actions: { gap: 8, alignItems: "center" },
});
