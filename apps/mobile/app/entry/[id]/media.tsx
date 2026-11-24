import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { goBack, Photo } from "../../../components/bridge";
import { formatSeconds, formatShort } from "../../../lib/format";
import { findEntry, useJournal } from "../../../lib/journal";
import { useScreenWidth } from "../../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

// entry 04 · media viewer. Clips are stills in the demo, so play runs the progress bar only.
export default function MediaViewerScreen() {
  const insets = useSafeAreaInsets();
  const { id, index } = useLocalSearchParams<{ id: string; index?: string }>();
  const { entries } = useJournal();
  const entry = findEntry(entries, id);
  const width = useScreenWidth();
  const [page, setPage] = useState(Number(index ?? 0));
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0.35);

  const item = entry?.media[page];
  const length = item?.seconds ?? 0;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setProgress((current) => (current >= 1 ? 0 : current + 1 / Math.max(length * 10, 1))), 100);
    return () => clearInterval(timer);
  }, [playing, length]);

  if (!entry || !item) return null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.bar}>
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" onPress={goBack} style={styles.close}>
          <View style={[styles.closeLine, { transform: [{ rotate: "45deg" }] }]} />
          <View style={[styles.closeLine, { transform: [{ rotate: "-45deg" }] }]} />
        </Pressable>
        {item.kind === "video" ? (
          // ··· opens entry 05, labelling which song the clip is.
          <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Label this clip" onPress={() => router.push({ pathname: "/entry/[id]/label", params: { id: entry.id, media: item.id } })} style={styles.more}>
            {[0, 1, 2].map((dot) => (
              <View key={dot} style={styles.moreDot} />
            ))}
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: page * width, y: 0 }}
        onMomentumScrollEnd={(event) => {
          setPage(Math.round(event.nativeEvent.contentOffset.x / width));
          setPlaying(false);
          setProgress(0);
        }}
        style={styles.flex}
      >
        {entry.media.map((media) => (
          <Pressable key={media.id} accessibilityRole="button" accessibilityLabel={media.kind === "video" ? (playing ? "Pause" : "Play") : "Photo"} onPress={() => media.kind === "video" && setPlaying((current) => !current)} style={{ width }}>
            <Photo source={media.photo} style={styles.flex}>
              {media.kind === "video" && !playing ? (
                <View style={styles.playWrap}>
                  <View style={styles.playRing}>
                    <View style={styles.play} />
                  </View>
                </View>
              ) : null}
            </Photo>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.playback}>
        {item.kind === "video" ? (
          <>
            <View style={styles.track}>
              <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
              <View style={[styles.knob, { left: `${progress * 100}%` }]} />
            </View>
            <View style={styles.times}>
              <Text style={type.monoLabel}>{formatSeconds(progress * length)}</Text>
              <Text style={type.monoLabel}>{formatSeconds(length)}</Text>
            </View>
          </>
        ) : null}
        <Text style={[type.monoLabel, styles.caption]}>
          {[item.song, entry.venue, formatShort(entry.date)].filter(Boolean).join(" · ")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#000" },
  bar: { height: 60, paddingHorizontal: BRIDGE_MARGIN, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: bridge.bgBase },
  close: { width: 44, height: 44, justifyContent: "center" },
  closeLine: { position: "absolute", width: 20, height: 1.5, backgroundColor: bridge.labelPrimary },
  more: { flexDirection: "row", gap: 3, height: 44, alignItems: "center" },
  moreDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: bridge.labelPrimary },
  playWrap: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  playRing: { width: 60, height: 60, borderRadius: 30, borderWidth: 1.5, borderColor: bridge.labelPrimary, alignItems: "center", justifyContent: "center" },
  play: {
    marginLeft: 5,
    borderLeftWidth: 16,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: bridge.labelPrimary,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
  },
  playback: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 16, paddingBottom: 20, gap: 8, backgroundColor: "#000" },
  track: { height: 2, backgroundColor: bridge.labelTertiary, justifyContent: "center" },
  trackFill: { height: 2, backgroundColor: bridge.labelPrimary },
  knob: { position: "absolute", width: 8, height: 8, marginLeft: -4, borderRadius: 4, backgroundColor: bridge.labelPrimary },
  times: { flexDirection: "row", justifyContent: "space-between" },
  caption: { textAlign: "center", paddingTop: 4 },
});
