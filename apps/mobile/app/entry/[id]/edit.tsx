import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { goBack, Group, noWebOutline, Photo, Rating, Row, Screen, TextAction, Title, TopBar } from "../../../components/bridge";
import { DateEditSheet, TextEditSheet } from "../../../components/EditSheet";
import { ARTISTS, Entry, VENUES } from "../../../lib/data";
import { formatDayFirst, formatSeconds, parseDate, toDateString } from "../../../lib/format";
import { findEntry, useJournal } from "../../../lib/journal";
import { useScreenWidth } from "../../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

// entry 03 · edit. Changes only land when you tap keep it.
export default function EditEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, updateEntry } = useJournal();
  const original = findEntry(entries, id);
  const [entry, setEntry] = useState<Entry | undefined>(original);
  const [editing, setEditing] = useState<"artist" | "venue" | "date" | null>(null);
  const width = useScreenWidth();
  const slot = (width - BRIDGE_MARGIN * 2 - 12) / 4;

  if (!entry) return <Screen header={<TopBar />}>{null}</Screen>;
  const set = (changes: Partial<Entry>) => setEntry({ ...entry, ...changes });

  // "drag to reorder" stand-in: tapping a photo moves it one place to the front.
  const moveForward = (index: number) => {
    if (index === 0) return;
    const media = [...entry.media];
    [media[index - 1], media[index]] = [media[index], media[index - 1]];
    set({ media });
  };

  return (
    <Screen
      header={
        <TopBar
          left={<TextAction label="cancel" muted onPress={goBack} />}
          right={
            <TextAction
              label="keep it"
              onPress={() => {
                updateEntry(entry.id, entry);
                router.back();
              }}
            />
          }
        />
      }
      contentStyle={styles.body}
    >
      <Title>edit entry</Title>
      <View style={styles.sections}>
        <View style={styles.group}>
          <Text style={type.monoLabel}>photos · drag to reorder</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
            {entry.media.map((item, index) => (
              <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Move ${item.kind} ${index + 1} earlier`} onPress={() => moveForward(index)}>
                <Photo source={item.photo} radius={8} style={{ width: slot, height: 114 }}>
                  {item.kind === "video" && item.seconds ? <Text style={[type.monoLabel, styles.duration]}>{formatSeconds(item.seconds)}</Text> : null}
                </Photo>
              </Pressable>
            ))}
            <Pressable accessibilityRole="button" accessibilityLabel="Add photos" onPress={() => router.push({ pathname: "/log/media", params: { entry: entry.id } })} style={[styles.addTile, { width: slot }]}>
              <Text style={[type.displayTitle, styles.secondary]}>+</Text>
            </Pressable>
          </ScrollView>
        </View>

        <Rating value={entry.rating} size="large" onChange={(rating) => set({ rating })} />

        <Group label="the night">
          <Row label="artist" labelStyle="default" value={entry.artist} chevron={false} onPress={() => setEditing("artist")} />
          <Row label="venue" labelStyle="default" value={entry.venue} chevron={false} onPress={() => setEditing("venue")} />
          <Row label="date" labelStyle="default" value={formatDayFirst(entry.date)} chevron={false} onPress={() => setEditing("date")} />
          <Row label="rating" labelStyle="default" value={entry.rating ? `${entry.rating} of 5` : "not yet"} chevron={false} last />
        </Group>

        <View style={styles.group}>
          <Text style={type.monoLabel}>note</Text>
          <TextInput
            value={entry.note}
            onChangeText={(note) => set({ note })}
            multiline
            placeholder="what happened?"
            placeholderTextColor={bridge.labelTertiary}
            selectionColor={bridge.accent}
            accessibilityLabel="note"
            style={[type.bodyDefault, styles.note, noWebOutline]}
          />
        </View>
      </View>

      <TextEditSheet
        visible={editing === "artist" || editing === "venue"}
        label={editing ?? ""}
        value={editing === "artist" ? entry.artist : editing === "venue" ? entry.venue : ""}
        suggestions={editing === "artist" ? ARTISTS : VENUES.map((venue) => venue.name)}
        onSave={(value) => value && editing && editing !== "date" && set({ [editing]: value })}
        onClose={() => setEditing(null)}
      />
      <DateEditSheet visible={editing === "date"} value={parseDate(entry.date)} onSave={(date) => set({ date: toDateString(date) })} onClose={() => setEditing(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  secondary: { color: bridge.labelSecondary },
  body: { paddingBottom: 40 },
  sections: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 24, gap: 24 },
  group: { gap: 8 },
  strip: { gap: 4 },
  duration: { position: "absolute", right: 8, bottom: 8, color: bridge.labelPrimary },
  addTile: { height: 114, borderRadius: 8, borderWidth: 1, borderColor: bridge.separator, backgroundColor: bridge.bgSurface, alignItems: "center", justifyContent: "center" },
  note: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, backgroundColor: bridge.bgSurface, textAlignVertical: "top" },
});
