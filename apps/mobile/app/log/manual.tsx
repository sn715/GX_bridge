import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Group, Row, Screen, TextAction, Title, TopBar } from "../../components/bridge";
import { DateEditSheet, TextEditSheet } from "../../components/EditSheet";
import { ARTISTS, VENUES } from "../../lib/data";
import { formatDayFirst, toDateString } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { BRIDGE_MARGIN } from "../../lib/theme";

type Field = "artist" | "venue" | "city" | "supportActs";

// add 04 · manual: "add the show", for nights search can't find.
export default function ManualAddScreen() {
  const { draft, updateDraft, startDraft } = useJournal();
  const params = useLocalSearchParams<{ artist?: string }>();
  const [editing, setEditing] = useState<Field | "date" | null>(null);

  // Arriving from search's "log it yourself" carries the query along.
  useEffect(() => {
    if (params.artist) startDraft({ artist: params.artist });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.artist]);

  const ready = !!(draft.artist.trim() && draft.venue.trim() && draft.date);
  const labels: Record<Field, string> = { artist: "artist", venue: "venue", city: "city", supportActs: "support acts" };

  return (
    <Screen
      header={<TopBar right={<TextAction label="next" disabled={!ready} onPress={() => router.push("/log/media")} />} />}
      contentStyle={styles.body}
    >
      <Title>add the show</Title>
      <View style={styles.groups}>
        <Group label="the night">
          <Row label="artist" labelStyle="default" valueStyle="body" value={draft.artist || "add"} onPress={() => setEditing("artist")} />
          <Row label="venue" labelStyle="default" valueStyle="body" value={draft.venue || "add"} onPress={() => setEditing("venue")} />
          <Row label="city" labelStyle="default" valueStyle="body" value={draft.city || "add"} onPress={() => setEditing("city")} />
          <Row label="date" labelStyle="default" valueStyle="body" value={draft.date ? formatDayFirst(toDateString(draft.date)) : "add"} onPress={() => setEditing("date")} last />
        </Group>
        <Group label="optional">
          <Row label="support acts" labelStyle="default" valueStyle="body" value={draft.supportActs || "add"} onPress={() => setEditing("supportActs")} last />
        </Group>
      </View>

      <TextEditSheet
        visible={editing !== null && editing !== "date"}
        label={editing && editing !== "date" ? labels[editing] : ""}
        value={editing && editing !== "date" ? draft[editing] : ""}
        suggestions={editing === "artist" ? ARTISTS : editing === "venue" ? VENUES.map((venue) => venue.name) : []}
        onSave={(value) => {
          if (!editing || editing === "date") return;
          const venue = editing === "venue" ? VENUES.find((item) => item.name === value) : null;
          updateDraft({ [editing]: value, ...(venue && !draft.city ? { city: venue.city } : {}) });
        }}
        onClose={() => setEditing(null)}
      />
      <DateEditSheet visible={editing === "date"} value={draft.date} onSave={(date) => updateDraft({ date })} onClose={() => setEditing(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 24 },
  groups: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 32, gap: 32 },
});
