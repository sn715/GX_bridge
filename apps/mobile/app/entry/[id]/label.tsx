import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Group, Row, Screen, TextAction, Title, TopBar } from "../../../components/bridge";
import { findEntry, useJournal } from "../../../lib/journal";
import { BRIDGE_MARGIN } from "../../../lib/theme";

// The demo's "detection" result: the song the clip is most likely from.
const DETECTED = { song: "bruised", confidence: 82 };

// entry 05 · media label: "what song is this?"
export default function MediaLabelScreen() {
  const { id, media } = useLocalSearchParams<{ id: string; media: string }>();
  const { entries, updateEntry } = useJournal();
  const entry = findEntry(entries, id);
  const clip = entry?.media.find((item) => item.id === media);
  const [song, setSong] = useState<string | null>(clip?.song ?? DETECTED.song);
  if (!entry || !clip) return <Screen header={<TopBar />}>{null}</Screen>;

  const setlist = (entry.setlist ? [...entry.setlist.main, ...entry.setlist.encore] : []).filter((item) => item !== DETECTED.song).slice(0, 4);

  const keep = () => {
    updateEntry(entry.id, { media: entry.media.map((item) => (item.id === clip.id ? { ...item, song } : item)) });
    router.back();
  };

  return (
    <Screen header={<TopBar right={<TextAction label="keep it" onPress={keep} />} />} contentStyle={styles.body}>
      <Title>what song is this?</Title>
      <View style={styles.groups}>
        <Group label="detected">
          <Row label={DETECTED.song} labelStyle="default" sublabel={`${DETECTED.confidence}% confidence`} checked={song === DETECTED.song} chevron={false} onPress={() => setSong(DETECTED.song)} last />
        </Group>
        {setlist.length > 0 ? (
          <Group label="from the setlist">
            {setlist.map((item, index) => (
              <Row key={item} label={item} labelStyle="default" checked={song === item} chevron={false} onPress={() => setSong(item)} last={index === setlist.length - 1} />
            ))}
          </Group>
        ) : null}
        <Group>
          <Row label="not a song" labelStyle="default" checked={song === null} chevron={false} onPress={() => setSong(null)} last />
        </Group>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 40 },
  groups: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 28, gap: 24 },
});
