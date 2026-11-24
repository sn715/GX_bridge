import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { Avatar, ICONS, IconButton, openLogShow, Photo, Screen, SectionHead, TopBar } from "../../components/bridge";
import { PrimaryButton, SecondaryButton } from "../../components/ui";
import { formatShort } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { profileStats } from "../../lib/stats";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const THIS_YEAR = "2026";

// 7.1 profile · own and 7.1b nothing logged. The "you" tab. Settings sits behind the icon top right.
export default function ProfileScreen() {
  const { profile, entries, friends } = useJournal();
  const stats = profileStats(entries, THIS_YEAR);
  const favorites = entries.filter((entry) => entry.favorite);
  const row = favorites.length ? favorites : entries.slice(0, 5);

  return (
    <Screen tab="profile" header={<TopBar back="none" right={<IconButton icon={ICONS.settings} label="Settings" onPress={() => router.push("/settings")} />} />} contentStyle={styles.body}>
      <View style={styles.header}>
        <Avatar name={profile.name || profile.handle || "you"} size={72} photoUri={profile.photoUri} />
        <View>
          <Text style={type.displayTitle}>{profile.name || "you"}</Text>
          <Text style={type.monoMeta}>@{profile.handle}</Text>
        </View>
        {profile.bio ? <Text style={[type.bodyDefault, styles.secondary]}>{profile.bio}</Text> : null}
        <View style={styles.friendsRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${friends.length} friends`} onPress={() => router.push("/you/friends")} style={styles.friendsLink}>
            <Text style={type.bodyDefault}>
              {friends.length} {friends.length === 1 ? "friend" : "friends"}
            </Text>
            <Image source={ICONS.chevronRight16} style={styles.icon16} />
          </Pressable>
          <SecondaryButton label="edit profile" onPress={() => router.push("/you/edit")} />
        </View>
      </View>

      {entries.length === 0 ? (
        // Stats, recap and favourites stay hidden until there is something to show.
        <View style={styles.empty}>
          <Text style={[type.bodyRow, styles.center]}>nothing logged yet.</Text>
          <Text style={[type.bodyDefault, styles.secondary, styles.center]}>add the last show you went to.</Text>
          <View style={styles.emptyButtons}>
            <PrimaryButton label="log a show" onPress={openLogShow} />
            <SecondaryButton label="find friends" onPress={() => router.push("/you/friends")} />
          </View>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <SectionHead label="stats" onSeeAll={() => router.push("/you/stats")} />
            <View style={styles.strip}>
              <Stat value={stats.thisYear} label="this year" />
              <Stat value={stats.allTime} label="all time" />
              <Stat value={stats.venues} label="venues" />
              <Stat value={stats.artists} label="artists" />
            </View>
          </View>

          {stats.mostSeen ? (
            // 8.1 recap card. The recap sequence itself is on hold, so for now it opens the year's stats.
            <Pressable accessibilityRole="button" accessibilityLabel="Your year in shows" onPress={() => router.push({ pathname: "/you/stats", params: { year: THIS_YEAR } })} style={styles.recap}>
              <View style={styles.flex}>
                <Text style={type.monoSection}>recap · {THIS_YEAR}</Text>
                <Text style={type.bodyRow}>your year in shows</Text>
                <Text style={type.monoMeta}>
                  most seen: {stats.mostSeen.artist}, {stats.mostSeen.count} {stats.mostSeen.count === 1 ? "time" : "times"}
                </Text>
              </View>
              <Image source={ICONS.chevronRight} style={styles.icon24} />
            </Pressable>
          ) : null}

          <View style={styles.section}>
            <SectionHead label="my diary" onSeeAll={() => router.push("/diary")} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.favRow}>
              {row.map((entry) => (
                <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${entry.artist}, ${entry.venue}`} onPress={() => router.push(`/entry/${entry.id}`)} style={styles.fav}>
                  <Photo source={entry.media[0]?.photo ?? null} style={styles.favPhoto} />
                  <View>
                    <Text style={type.bodyRow} numberOfLines={1}>
                      {entry.artist}
                    </Text>
                    <Text style={type.monoLabel} numberOfLines={1}>
                      {entry.venue.replace(" theater", "")} · {formatShort(entry.date)}
                    </Text>
                  </View>
                </Pressable>
              ))}
              {favorites.length > 0 ? (
                // Not in 7.1: 7.5 favourites needs a way in.
                <Pressable accessibilityRole="button" onPress={() => router.push("/you/favorites")} style={[styles.favPhoto, styles.favMore]}>
                  <Text style={[type.bodyDefault, styles.secondary]}>all favorites →</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </View>
        </>
      )}
    </Screen>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={type.headingStat}>{value}</Text>
      <Text style={type.monoLabel}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  strip: { padding: 16, borderRadius: 8, backgroundColor: bridge.bgSurface, flexDirection: "row", gap: 8 },
  stat: { flex: 1 },
});

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 4 },
  secondary: { color: bridge.labelSecondary },
  center: { textAlign: "center" },
  icon16: { width: 16, height: 16 },
  icon24: { width: 24, height: 24 },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 32, gap: 40 },
  header: { gap: 12 },
  friendsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  friendsLink: { flexDirection: "row", alignItems: "center", gap: 4, height: 44 },
  section: { gap: 8 },
  strip: statStyles.strip,
  stat: statStyles.stat,
  recap: { paddingLeft: 16, paddingRight: 12, paddingVertical: 16, borderRadius: 8, backgroundColor: bridge.bgSurface, flexDirection: "row", alignItems: "center", gap: 12 },
  rowScroll: { marginRight: -BRIDGE_MARGIN },
  favRow: { gap: 12, paddingRight: BRIDGE_MARGIN },
  fav: { width: 140, gap: 8 },
  favPhoto: { width: 140, height: 140 },
  favMore: { borderWidth: 1, borderColor: bridge.separator, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", gap: 8, paddingTop: 40 },
  emptyButtons: { gap: 8, paddingTop: 16, alignItems: "center" },
});
