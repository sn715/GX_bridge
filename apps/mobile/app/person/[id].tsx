import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";

import { Avatar, DiaryRow, ICONS, OfflineLine, Photo, Screen, TopBar } from "../../components/bridge";
import { PrimaryButton, SecondaryButton } from "../../components/ui";
import { IMAGES, personById, PhotoSource, POSTS } from "../../lib/data";
import { formatShort } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { useScreenWidth } from "../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const PUBLIC_PHOTOS: PhotoSource[] = [{ image: IMAGES.kali }, { image: IMAGES.ryanHero }, { image: IMAGES.sabrina }, { image: IMAGES.djo }, { image: IMAGES.stage }, { image: IMAGES.lorde }];

// 7.2 profile · other user. Add friend is the one primary button. 10.1b: offline, add friend goes disabled and says why.
export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = personById(id);
  const { entries, friends, toggleFriend, offline } = useJournal();
  const width = useScreenWidth();
  if (!person) return <Screen tab="social" header={<TopBar />}>{null}</Screen>;

  const isFriend = friends.includes(person.id);
  const theirPosts = POSTS.filter((post) => post.personId === person.id);
  // Shows you both went to come first: the most specific thing on the page.
  const both = entries.filter((entry) => theirPosts.some((post) => post.artist === entry.artist && post.date === entry.date));
  const tile = (width - BRIDGE_MARGIN * 2 - 8) / 3;

  return (
    <Screen tab="social" header={<TopBar />} contentStyle={styles.body}>
      <View style={styles.header}>
        <Avatar name={person.name} size={72} />
        <View>
          <Text style={type.displayTitle}>{person.name}</Text>
          <Text style={type.monoMeta}>@{person.handle}</Text>
        </View>
        {person.bio ? <Text style={[type.bodyDefault, styles.secondary]}>{person.bio}</Text> : null}
        <View style={styles.friendsRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${person.mutualFriends} mutual friends`} onPress={() => router.push("/you/friends")} style={styles.mutual}>
            <Text style={type.bodyDefault}>{person.mutualFriends} mutual friends</Text>
            <Image source={ICONS.chevronRight16} style={styles.icon16} />
          </Pressable>
          {isFriend ? (
            <SecondaryButton label="friends ✓" onPress={() => toggleFriend(person.id)} disabled={offline} />
          ) : (
            <PrimaryButton label="add friend" onPress={() => toggleFriend(person.id)} disabled={offline} compact />
          )}
        </View>
        {offline && !isFriend ? <OfflineLine text="offline · add friend needs a connection" /> : null}
      </View>

      {both.length > 0 ? (
        <View style={styles.section}>
          <Text style={type.monoSection}>shows you both went to · {both.length}</Text>
          {both.map((entry) => (
            <DiaryRow key={entry.id} title={entry.artist} meta={`${entry.venue} · ${formatShort(entry.date)}`} photo={entry.media[0]?.photo ?? null} onPress={() => router.push(`/entry/${entry.id}`)} />
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        {/* Once you are friends, their friends-only entries appear too. */}
        <Text style={type.monoSection}>
          {isFriend ? "entries" : "public entries"} · {isFriend ? PUBLIC_PHOTOS.length : PUBLIC_PHOTOS.length - 2}
        </Text>
        <View style={styles.grid}>
          {(isFriend ? PUBLIC_PHOTOS : PUBLIC_PHOTOS.slice(0, 4)).map((photo, index) => (
            <Photo key={index} source={photo} style={{ width: tile, height: tile }} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  secondary: { color: bridge.labelSecondary },
  icon16: { width: 16, height: 16 },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 32, gap: 40 },
  header: { gap: 12 },
  friendsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  mutual: { flexDirection: "row", alignItems: "center", gap: 4, height: 44 },
  section: { gap: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
});
