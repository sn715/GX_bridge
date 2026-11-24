import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Screen, TextAction, Title, TopBar } from "../../../components/bridge";
import { TertiaryButton } from "../../../components/ui";
import { formatSeconds } from "../../../lib/format";
import { useEntryTarget } from "../../../lib/useEntryTarget";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

const BARS = [10, 18, 26, 14, 34, 22, 40, 16, 28, 36, 20, 30, 12, 24, 38, 18, 26, 14, 30];

// entry 08 · voice memo: "say it instead". The demo doesn't record audio; the timer and waveform stand in for it.
export default function VoiceMemoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const target = useEntryTarget(id);
  const [seconds, setSeconds] = useState(target.voiceMemo ?? 0);
  const [recording, setRecording] = useState(false);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  const keep = () => {
    target.update({ voiceMemo: seconds || null });
    router.back();
  };

  return (
    <Screen
      scroll={false}
      header={<TopBar right={<TextAction label="keep it" disabled={recording || seconds === 0} onPress={keep} />} />}
      contentStyle={styles.body}
    >
      <Title>say it instead</Title>
      <Text style={[type.monoLabel, styles.sub]}>the audio is kept even if the words do not come through</Text>
      <View style={styles.center}>
        <View style={styles.wave}>
          {BARS.map((height, index) => (
            <View key={index} style={[styles.bar, { height: seconds || recording ? height : 4 }, recording && index % 3 === seconds % 3 && styles.barLive]} />
          ))}
        </View>
        <Text style={type.monoLabel}>{formatSeconds(seconds)}</Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={recording ? "Stop recording" : "Record"}
          onPress={() => setRecording((current) => !current)}
          style={styles.ring}
        >
          <View style={recording ? styles.stop : styles.record} />
        </Pressable>
        <TertiaryButton
          label="retake"
          onPress={() => {
            setRecording(false);
            setSeconds(0);
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingBottom: 24 },
  sub: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20 },
  wave: { height: 44, flexDirection: "row", alignItems: "center", gap: 4 },
  bar: { width: 2, borderRadius: 1, backgroundColor: bridge.labelSecondary },
  barLive: { backgroundColor: bridge.labelPrimary },
  controls: { alignItems: "center", gap: 20, paddingBottom: 12 },
  ring: { width: 76, height: 76, borderRadius: 38, borderWidth: 1.5, borderColor: bridge.separator, alignItems: "center", justifyContent: "center" },
  // The record button is the one place besides "delete account" with a warm colour, straight from entry 08.
  record: { width: 58, height: 58, borderRadius: 29, backgroundColor: bridge.record },
  stop: { width: 26, height: 26, borderRadius: 4, backgroundColor: bridge.record },
});
