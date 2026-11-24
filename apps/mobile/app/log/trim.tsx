import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Photo, Screen, Toggle, TopBar } from "../../components/bridge";
import { PrimaryButton } from "../../components/ui";
import { CAMERA_ROLL } from "../../lib/data";
import { formatSeconds } from "../../lib/format";
import { findEntry, useJournal } from "../../lib/journal";
import { useScreenWidth } from "../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const FRAMES = 8;
const MIN_FRAMES = 1;

// L2 trim video: watch and trim before the clip joins the strip. The selection is an outline, not a colour.
// Tap a frame to move the nearer handle to it.
export default function TrimScreen() {
  const { id, entry: entryId } = useLocalSearchParams<{ id: string; entry?: string }>();
  const { draft, updateDraft, entries, updateEntry } = useJournal();
  const clip = CAMERA_ROLL.find((item) => item.id === id);
  const width = useScreenWidth();
  const total = clip?.seconds ?? 15;
  const [range, setRange] = useState({ start: 1, end: Math.min(FRAMES, 5) });
  const [sound, setSound] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const perFrame = total / FRAMES;
  const start = range.start * perFrame;
  const end = range.end * perFrame;
  const frameWidth = (width - BRIDGE_MARGIN * 2) / FRAMES;

  // Clips are stills in the demo, so play only runs the playhead across the kept range.
  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => setPlayhead((current) => (current >= 1 ? 0 : current + 0.05)), 100);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing]);

  if (!clip) return <Screen header={<TopBar />}>{null}</Screen>;

  const tapFrame = (index: number) => {
    const mid = (range.start + range.end) / 2;
    if (index < mid) setRange({ ...range, start: Math.min(index, range.end - MIN_FRAMES) });
    else setRange({ ...range, end: Math.max(index + 1, range.start + MIN_FRAMES) });
  };

  const keep = () => {
    const kept = { ...clip, id: `${clip.id}-${Date.now()}`, seconds: end - start };
    const entry = entryId ? findEntry(entries, entryId) : undefined;
    if (entry) updateEntry(entry.id, { media: [...entry.media, kept] });
    else updateDraft({ media: [...draft.media, kept] });
    router.back();
  };

  return (
    <Screen
      scroll={false}
      header={<TopBar />}
      footer={
        <View style={styles.bottom}>
          <PrimaryButton label="keep it" onPress={keep} />
        </View>
      }
      contentStyle={styles.body}
    >
      <Pressable accessibilityRole="button" accessibilityLabel={playing ? "Pause" : "Play"} onPress={() => setPlaying((current) => !current)}>
        <Photo source={clip.photo} radius={8} style={styles.preview}>
          <View style={styles.playOverlay}>
            {playing ? (
              <View style={styles.pause}>
                <View style={styles.pauseBar} />
                <View style={styles.pauseBar} />
              </View>
            ) : (
              <View style={styles.play} />
            )}
          </View>
        </Photo>
      </Pressable>

      <View style={styles.times}>
        <Text style={[type.monoMeta, styles.primary]}>
          {formatSeconds(start)} – {formatSeconds(end)}
        </Text>
        <Text style={type.monoMeta}>{Math.round(end - start)} sec</Text>
      </View>

      <View style={styles.film}>
        {Array.from({ length: FRAMES }, (_, index) => (
          <Pressable key={index} accessibilityRole="button" accessibilityLabel={`Frame at ${formatSeconds(index * perFrame)}`} onPress={() => tapFrame(index)} style={[styles.frame, { width: frameWidth }]}>
            <Photo source={clip.photo} style={StyleSheet.absoluteFill} />
            {index < range.start || index >= range.end ? <View style={styles.dim} /> : null}
          </Pressable>
        ))}
        <View pointerEvents="none" style={[styles.selection, { left: range.start * frameWidth, width: (range.end - range.start) * frameWidth }]}>
          <View style={[styles.handle, styles.handleLeft]} />
          <View style={[styles.handle, styles.handleRight]} />
          {playing ? <View style={[styles.playhead, { left: `${playhead * 100}%` }]} /> : null}
        </View>
      </View>

      <View style={styles.sound}>
        <Text style={type.bodyRow}>sound</Text>
        <Toggle label="sound" value={sound} onChange={setSound} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  primary: { color: bridge.labelPrimary },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, gap: 24 },
  preview: { height: 420, backgroundColor: bridge.filler },
  playOverlay: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.2)" },
  play: {
    width: 0,
    height: 0,
    marginLeft: 6,
    borderLeftWidth: 18,
    borderTopWidth: 11,
    borderBottomWidth: 11,
    borderLeftColor: bridge.labelPrimary,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
  },
  pause: { flexDirection: "row", gap: 6 },
  pauseBar: { width: 5, height: 20, backgroundColor: bridge.labelPrimary },
  times: { flexDirection: "row", justifyContent: "space-between" },
  film: { height: 56, flexDirection: "row", borderRadius: 8, overflow: "hidden" },
  frame: { height: 56, borderRightWidth: 1, borderRightColor: bridge.bgBase, overflow: "hidden" },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(18,18,20,0.6)" },
  selection: { position: "absolute", top: 0, bottom: 0, borderWidth: 2, borderColor: bridge.labelPrimary, borderRadius: 6 },
  handle: { position: "absolute", top: 16, width: 5, height: 20, borderRadius: 3, backgroundColor: bridge.labelPrimary },
  handleLeft: { left: 4 },
  handleRight: { right: 4 },
  playhead: { position: "absolute", top: 0, bottom: 0, width: 2, backgroundColor: bridge.labelPrimary },
  sound: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bottom: { alignItems: "center", paddingTop: 16, paddingBottom: 32 },
});
