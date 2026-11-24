import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { noWebOutline, Rating, Screen, TextAction, Title, TopBar } from "../../../components/bridge";
import { formatShort } from "../../../lib/format";
import { useEntryTarget } from "../../../lib/useEntryTarget";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

const PROMPTS = ["who did you go with?", "what surprised you?"];
const LIMIT = 280;

// entry 07 · notes ("what happened?"). While logging (add 09) it also carries the rating, and "skip" leaves it blank.
export default function NotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const target = useEntryTarget(id);
  const [note, setNote] = useState(target.note);
  const [rating, setRating] = useState(target.rating);

  const keep = () => {
    target.update({ note: note.trim(), rating });
    router.back();
  };
  const meta = [target.artist.toLowerCase(), target.venue, target.date ? formatShort(target.date) : null].filter(Boolean).join(" · ");

  return (
    <Screen header={<TopBar right={target.isDraft && !note.trim() ? <TextAction label="skip" onPress={() => router.back()} /> : <TextAction label="keep it" onPress={keep} />} />} contentStyle={styles.body}>
      <Title>what happened?</Title>
      <View style={styles.content}>
        {meta ? <Text style={type.monoLabel}>{meta}</Text> : null}
        {target.isDraft ? <Rating value={rating} size="medium" onChange={setRating} /> : null}
        <TextInput
          value={note}
          onChangeText={(text) => setNote(text.slice(0, LIMIT))}
          multiline
          autoFocus
          placeholder="what was your favorite part?"
          placeholderTextColor={bridge.labelTertiary}
          selectionColor={bridge.accent}
          accessibilityLabel="what happened?"
          style={[type.bodyDefault, styles.box, noWebOutline]}
        />
        <View style={styles.prompts}>
          {PROMPTS.map((prompt) => (
            <Pressable key={prompt} accessibilityRole="button" accessibilityLabel={`Prompt: ${prompt}`} onPress={() => setNote((current) => `${current}${current && !current.endsWith(" ") ? " " : ""}${prompt} `)} style={styles.prompt}>
              <Text style={type.monoLabel}>{prompt}</Text>
            </Pressable>
          ))}
          {/* Not in the frames: entry 08's voice memo needs a way in, and it is the spoken version of this screen. */}
          <Pressable accessibilityRole="button" onPress={() => router.push(`/entry/${id}/voice`)} style={styles.prompt}>
            <Text style={type.monoLabel}>say it instead</Text>
          </Pressable>
        </View>
        <Text style={[type.monoLabel, styles.count]}>
          {note.length} / {LIMIT}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 40 },
  content: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 12, gap: 16 },
  box: { minHeight: 76, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, backgroundColor: bridge.bgSurface, textAlignVertical: "top" },
  prompts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  prompt: { height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: bridge.bgRaised, justifyContent: "center" },
  count: { color: bridge.labelTertiary },
});
