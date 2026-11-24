import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Avatar, Photo, Rating } from "./bridge";
import { personById, Post } from "../lib/data";
import { formatShort } from "../lib/format";
import { bridge, type } from "../lib/theme";

// "entry card" from the design system: someone's post with who, when, the photo, the show and their note.
export function EntryCard({ post }: { post: Post }) {
  const person = personById(post.personId)!;
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${person.name}, ${post.ago} ago`} onPress={() => router.push(`/person/${person.id}`)} style={styles.header}>
        <Avatar name={person.name} size={32} ring />
        <Text style={[type.bodyDefault, styles.flex]}>{person.name}</Text>
        <Text style={type.monoMeta}>{post.ago}</Text>
      </Pressable>
      <Photo source={post.photo} radius={6} style={styles.photo} />
      <Pressable accessibilityRole="button" accessibilityLabel={`${post.artist} at ${post.venue}`} onPress={() => router.push(`/artist/${encodeURIComponent(post.artist)}`)} style={styles.body}>
        <Text style={type.headingCard}>{post.artist}</Text>
        <Text style={type.monoMeta}>
          {post.venue} · {formatShort(post.date)}
        </Text>
        <Rating value={post.rating} />
        {post.note ? <Text style={type.bodyDefault}>{post.note}</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  header: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  photo: { height: 240 },
  body: { paddingTop: 16, paddingBottom: 20, paddingHorizontal: 20, gap: 8 },
});
