import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";

import { Photo, Screen, TopBar } from "../../components/bridge";
import { PermissionSheet } from "../../components/PermissionSheet";
import { PrimaryButton, TertiaryButton } from "../../components/ui";
import { CAMERA_ROLL, Media } from "../../lib/data";
import { formatSeconds } from "../../lib/format";
import { findEntry, useJournal } from "../../lib/journal";
import { useScreenWidth } from "../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const SLOTS = 4;
const GAP = 4;
type Filter = "all" | "videos" | "albums";

// L1 add media and L3 media added. Tapping a photo drops it into the strip; tapping a video opens trim first.
// Also opened from an entry's "add photos" (entry=<id>), which adds to that entry instead of the draft.
export default function MediaPickerScreen() {
  const { entry: entryId } = useLocalSearchParams<{ entry?: string }>();
  const { draft, updateDraft, entries, updateEntry, denied } = useJournal();
  const entry = entryId ? findEntry(entries, entryId) : undefined;
  const media = entry ? entry.media : draft.media;
  const setMedia = (next: Media[]) => (entry ? updateEntry(entry.id, { media: next }) : updateDraft({ media: next }));
  const [filter, setFilter] = useState<Filter>("all");
  const [permission, setPermission] = useState<"photos" | null>(null);
  const width = useScreenWidth();
  const tile = (width - BRIDGE_MARGIN * 2 - GAP * 2) / 3;
  const slot = (width - BRIDGE_MARGIN * 2 - GAP * 3) / 4;

  // Once something is in the strip it leaves the grid, so nothing gets picked twice.
  const inStrip = new Set(media.map((item) => item.id));
  const roll = CAMERA_ROLL.filter((item) => !inStrip.has(item.id) && (filter !== "videos" || item.kind === "video"));

  const pick = (item: Media) => {
    if (item.kind === "video") router.push({ pathname: "/log/trim", params: { id: item.id, ...(entry ? { entry: entry.id } : {}) } });
    else setMedia([...media, item]);
  };

  const addFromLibrary = async () => {
    if (denied.includes("photos")) return setPermission("photos");
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images", "videos"], allowsMultipleSelection: true });
    if (result.canceled) return;
    setMedia([
      ...media,
      ...result.assets.map((asset, index) => ({
        id: `picked-${Date.now()}-${index}`,
        photo: { uri: asset.uri },
        kind: asset.type === "video" ? ("video" as const) : ("photo" as const),
        seconds: asset.duration ? asset.duration / 1000 : undefined,
      })),
    ]);
  };

  const next = () => (entry ? router.back() : router.push("/log/details"));
  const empties = Math.max(0, SLOTS - media.length - 1);

  return (
    <Screen
      scroll={false}
      header={<TopBar />}
      footer={<View style={styles.bottom}>{media.length > 0 ? <PrimaryButton label={entry ? "keep it" : "continue"} onPress={next} /> : <TertiaryButton label="skip →" onPress={next} />}</View>}
    >
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip} style={styles.stripScroll}>
          {media.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Remove ${item.kind} from the strip`} onPress={() => setMedia(media.filter((other) => other.id !== item.id))}>
              <Photo source={item.photo} radius={8} style={[{ width: slot, height: 114 }, styles.filled]}>
                {item.kind === "video" && item.seconds ? <Text style={[type.monoLabel, styles.duration]}>{formatSeconds(item.seconds)}</Text> : null}
              </Photo>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Add from your library" onPress={addFromLibrary} style={[styles.addTile, { width: slot }]}>
            <Text style={[type.displayTitle, styles.secondary]}>+</Text>
          </Pressable>
          {Array.from({ length: empties }, (_, index) => (
            <View key={index} style={[styles.emptySlot, { width: slot }]} />
          ))}
        </ScrollView>

        <View style={styles.rollHead}>
          <Text style={type.monoSection}>camera roll</Text>
          <View style={styles.rule} />
          {(["all", "videos", "albums"] as Filter[]).map((item) => (
            <Pressable key={item} hitSlop={8} accessibilityRole="tab" accessibilityState={{ selected: filter === item }} onPress={() => setFilter(item)}>
              <Text style={[type.monoLabel, filter === item && styles.primary]}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.grid}>
          {roll.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.kind === "video" ? `Video, ${formatSeconds(item.seconds ?? 0)}` : "Photo"} onPress={() => pick(item)}>
              <Photo source={item.photo} radius={4} style={{ width: tile, height: tile }}>
                {item.kind === "video" && item.seconds ? <Text style={[type.monoLabel, styles.duration]}>{formatSeconds(item.seconds)}</Text> : null}
              </Photo>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <PermissionSheet permission={permission} onClose={() => setPermission(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  body: { paddingTop: 8, paddingHorizontal: BRIDGE_MARGIN, paddingBottom: 24, gap: 24 },
  stripScroll: { flexGrow: 0 },
  strip: { gap: GAP },
  filled: { backgroundColor: bridge.filler },
  addTile: {
    height: 114,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: bridge.separator,
    backgroundColor: bridge.bgSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  emptySlot: { height: 114, borderRadius: 8, borderWidth: 1, borderStyle: "dashed", borderColor: bridge.separator },
  duration: { position: "absolute", right: 8, bottom: 8, color: bridge.labelPrimary },
  rollHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: bridge.separator },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  bottom: { alignItems: "center", paddingTop: 16, paddingBottom: 32 },
});
