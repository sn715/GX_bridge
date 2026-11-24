import { ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { DashedUnderline, Photo, Rating, Screen, TopBar } from "../../components/bridge";
import { DateEditSheet, TextEditSheet } from "../../components/EditSheet";
import { PrimaryButton } from "../../components/ui";
import { ARTISTS, SEEN_BY, VENUES } from "../../lib/data";
import { formatSeconds, formatShort, toDateString } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const NOTE_LIMIT = 280;

// L4 / L5 option B: the entry is one sentence. i saw ___ at ___ on ___. it was ●●●●●. seen by ___.
// Every dotted word is tappable.
export default function SentenceEntryScreen() {
  const { draft, updateDraft, entries, saveDraft } = useJournal();
  const [editing, setEditing] = useState<"artist" | "venue" | "date" | null>(null);
  const [page, setPage] = useState(0);
  const ready = !!(draft.artist.trim() && draft.venue.trim() && draft.date);

  const keep = () => {
    const id = saveDraft();
    router.replace({ pathname: "/log/saved", params: { id } });
  };

  return (
    <Screen
      header={<TopBar />}
      footer={
        <View style={styles.bottom}>
          <PrimaryButton label="keep it" disabled={!ready} onPress={keep} />
        </View>
      }
      contentStyle={styles.body}
    >
      {draft.media.length > 0 ? (
        <View style={styles.stripBlock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={182}
            decelerationRate="fast"
            onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / 182))}
            scrollEventThrottle={32}
            contentContainerStyle={styles.strip}
            style={styles.stripScroll}
          >
            {draft.media.map((item) => (
              <Pressable key={item.id} accessibilityRole="button" accessibilityLabel="Change media" onPress={() => router.back()}>
                <Photo source={item.photo} radius={8} style={styles.card}>
                  {item.kind === "video" && item.seconds ? <Text style={[type.monoLabel, styles.duration]}>{formatSeconds(item.seconds)}</Text> : null}
                </Photo>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.pager}>
            {draft.media.map((item, index) => (
              <View key={item.id} style={[styles.pagerDot, index === page && styles.pagerOn]} />
            ))}
          </View>
        </View>
      ) : null}

      <Text style={type.monoSection}>entry #{entries.length + 1}</Text>

      <View style={styles.sentence}>
        <Plain>i saw</Plain>
        <Editable label="artist" value={draft.artist} placeholder="who" onPress={() => setEditing("artist")} />
        <Plain>at</Plain>
        <Editable label="venue" value={draft.venue} placeholder="where" onPress={() => setEditing("venue")} />
        <Plain>on</Plain>
        <Editable label="date" value={draft.date ? `${formatShort(toDateString(draft.date))}.` : ""} placeholder="when." onPress={() => setEditing("date")} />
      </View>
      <View style={styles.sentence}>
        <Plain>it was</Plain>
        <Rating value={draft.rating} size="large" onChange={(rating) => updateDraft({ rating })} />
      </View>
      <View style={styles.sentence}>
        <Plain>seen by</Plain>
        <Editable label="who sees this" value={`${SEEN_BY[draft.visibility]}.`} onPress={() => router.push("/entry/draft/visibility")} />
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Write about it" onPress={() => router.push("/entry/draft/notes")} style={styles.thoughts}>
        {draft.note ? (
          <>
            <Text style={type.bodyDefault}>{draft.note}</Text>
            <Text style={type.monoLabel}>
              {draft.note.length} / {NOTE_LIMIT}
            </Text>
          </>
        ) : (
          <Text style={[type.bodyRow, styles.tertiary]}>What was your favorite part?</Text>
        )}
        {draft.voiceMemo ? <Text style={type.monoLabel}>voice memo · {formatSeconds(draft.voiceMemo)}</Text> : null}
      </Pressable>

      <TextEditSheet
        visible={editing === "artist" || editing === "venue"}
        label={editing ?? ""}
        value={editing === "artist" ? draft.artist : editing === "venue" ? draft.venue : ""}
        suggestions={editing === "artist" ? ARTISTS : VENUES.map((venue) => venue.name)}
        onSave={(value) => editing && editing !== "date" && updateDraft({ [editing]: value })}
        onClose={() => setEditing(null)}
      />
      <DateEditSheet visible={editing === "date"} value={draft.date} onSave={(date) => updateDraft({ date })} onClose={() => setEditing(null)} />
    </Screen>
  );
}

function Plain({ children }: { children: ReactNode }) {
  return <Text style={[type.displayHeading, styles.tertiary]}>{children}</Text>;
}

function Editable({ label, value, placeholder, onPress }: { label: string; value: string; placeholder?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value || "not set"}`} onPress={onPress} style={styles.editable}>
      <Text style={[type.displayHeading, !value && styles.tertiary]}>{value || placeholder}</Text>
      <DashedUnderline />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tertiary: { color: bridge.labelTertiary },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 40, gap: 28 },
  stripBlock: { gap: 8 },
  stripScroll: { marginRight: -BRIDGE_MARGIN },
  strip: { gap: 8, paddingRight: BRIDGE_MARGIN },
  card: { width: 174, height: 234, backgroundColor: bridge.fillerLight },
  duration: { position: "absolute", right: 8, bottom: 8, color: bridge.labelPrimary },
  pager: { flexDirection: "row", gap: 6 },
  pagerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: bridge.labelTertiary },
  pagerOn: { backgroundColor: bridge.labelPrimary },
  sentence: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 6 },
  editable: { paddingBottom: 2 },
  thoughts: { paddingTop: 8, gap: 8 },
  bottom: { alignItems: "center", paddingTop: 16, paddingBottom: 32 },
});
