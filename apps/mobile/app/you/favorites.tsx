import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Photo, Rating, Screen, TextAction, TopBar } from "../../components/bridge";
import { formatShort } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// 7.5 favorites. Sort switches between show date and rating.
export default function FavoritesScreen() {
  const { entries } = useJournal();
  const [sort, setSort] = useState<"date" | "rating">("date");
  const favorites = entries.filter((entry) => entry.favorite).sort((a, b) => (sort === "rating" ? b.rating - a.rating : b.date.localeCompare(a.date)));

  return (
    <Screen tab="profile" header={<TopBar right={<TextAction label={`sort · ${sort}`} muted onPress={() => setSort(sort === "date" ? "rating" : "date")} />} />} contentStyle={styles.body}>
      <Text style={type.displayTitle}>favorites</Text>
      {favorites.length === 0 ? <Text style={[type.bodyDefault, styles.secondary]}>nothing here yet. add favorites from an entry's ··· menu.</Text> : null}
      {favorites.map((entry) => (
        <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${entry.artist}, ${entry.venue}`} onPress={() => router.push(`/entry/${entry.id}`)} style={styles.card}>
          <Photo source={entry.media[0]?.photo ?? null} style={styles.photo} />
          <View style={styles.text}>
            <Text style={type.headingStat}>{entry.artist}</Text>
            <Text style={type.monoMeta}>
              {entry.venue} · {formatShort(entry.date)}
            </Text>
            <Rating value={entry.rating} size="small" />
            {entry.note ? <Text style={type.bodyDefault}>{entry.note}</Text> : null}
          </View>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  secondary: { color: bridge.labelSecondary },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 32, gap: 16 },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  photo: { height: 180 },
  text: { padding: 16, gap: 6 },
});
