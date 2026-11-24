import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";

import { goBack, Group, ICONS, Photo, Rating, Row, Screen, Sheet, SmallButton, TopBar } from "../../../components/bridge";
import { formatSeconds, formatShort, plural } from "../../../lib/format";
import { findEntry, useJournal } from "../../../lib/journal";
import { useScreenWidth } from "../../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../../lib/theme";

const MEDIA_HEIGHT = 296;

// entry 01 detail and entry 02 sparse (no photos yet).
export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, updateEntry, deleteEntry, offline } = useJournal();
  const entry = findEntry(entries, id);
  const width = useScreenWidth();
  const [page, setPage] = useState(0);
  const [menu, setMenu] = useState<"closed" | "open" | "delete">("closed");

  if (!entry) return <Screen tab="profile" header={<TopBar />}>{null}</Screen>;

  const songs = entry.setlist ? entry.setlist.main.length + entry.setlist.encore.length : 0;
  const closeMenu = () => setMenu("closed");
  const go = (path: string) => {
    closeMenu();
    router.push(path as never);
  };

  return (
    <Screen
      tab="profile"
      header={
        <TopBar
          right={
            <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="More" onPress={() => setMenu("open")} style={styles.more}>
              {[0, 1, 2].map((dot) => (
                <View key={dot} style={styles.moreDot} />
              ))}
            </Pressable>
          }
        />
      }
      contentStyle={styles.body}
    >
      {entry.media.length > 0 ? (
        <View style={styles.media}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
            scrollEventThrottle={32}
          >
            {entry.media.map((item, index) => (
              <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Open ${item.kind} ${index + 1} of ${entry.media.length}`} onPress={() => router.push({ pathname: "/entry/[id]/media", params: { id: entry.id, index } })}>
                <Photo source={item.photo} style={{ width, height: MEDIA_HEIGHT }}>
                  {item.kind === "video" && item.seconds ? <Text style={[type.monoLabel, styles.duration]}>{formatSeconds(item.seconds)}</Text> : null}
                </Photo>
              </Pressable>
            ))}
          </ScrollView>
          {entry.media.length > 1 ? (
            <View style={styles.dots}>
              {entry.media.map((item, index) => (
                <View key={item.id} style={[styles.dot, index === page && styles.dotOn]} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.info}>
        <Text style={type.displayTitle}>{entry.artist}</Text>
        <Text style={type.monoLabel}>
          {entry.venue} · {formatShort(entry.date)}
        </Text>
        <View style={styles.meta}>
          <Rating value={entry.rating} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Who sees this: ${entry.visibility}`} onPress={() => router.push(`/entry/${entry.id}/visibility`)} style={styles.chip}>
            <Text style={styles.chipText}>{entry.visibility}</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={entry.note ? "Edit note" : "Write about it"} onPress={() => router.push(`/entry/${entry.id}/notes`)}>
          <Text style={[type.bodyDefault, !entry.note && styles.tertiary]}>{entry.note || "what happened? tap to write about it."}</Text>
        </Pressable>
      </View>

      {entry.media.length === 0 ? (
        <View style={styles.margin}>
          <View style={styles.noPhotos}>
            <Text style={[type.bodyDefault, styles.secondary]}>no photos from this night</Text>
            <SmallButton label="add photos" onPress={() => router.push({ pathname: "/log/media", params: { entry: entry.id } })} />
          </View>
        </View>
      ) : null}

      {entry.setlist || entry.voiceMemo ? (
        <View style={styles.margin}>
          <View style={styles.card}>
            {entry.setlist ? <CardRow label="setlist" value={plural(songs, "song")} onPress={() => router.push(`/entry/${entry.id}/setlist`)} divider={!!entry.voiceMemo} /> : null}
            {entry.voiceMemo ? <CardRow label="voice memo" value={formatSeconds(entry.voiceMemo)} onPress={() => router.push(`/entry/${entry.id}/voice`)} /> : null}
          </View>
        </View>
      ) : null}

      <Sheet visible={menu !== "closed"} onClose={closeMenu}>
        {menu === "open" ? (
          <View style={styles.sheetBody}>
            <Group>
              <Row label="edit entry" onPress={() => go(`/entry/${entry.id}/edit`)} />
              <Row label="who sees this" value={entry.visibility} onPress={() => go(`/entry/${entry.id}/visibility`)} />
              <Row label={entry.favorite ? "remove from favorites" : "add to favorites"} chevron={false} onPress={() => (updateEntry(entry.id, { favorite: !entry.favorite }), closeMenu())} />
              <Row label="write about it" onPress={() => go(`/entry/${entry.id}/notes`)} />
              <Row label="say it instead" sublabel="record a voice memo" onPress={() => go(`/entry/${entry.id}/voice`)} />
              <Row label="share" value={offline ? "needs a connection" : undefined} chevron={false} onPress={offline ? undefined : closeMenu} last />
            </Group>
            <Group>
              <Row label="delete entry" destructive chevron={false} onPress={() => setMenu("delete")} last />
            </Group>
          </View>
        ) : (
          <View style={styles.sheetBody}>
            <Text style={[type.headingCard, styles.centerText]}>delete this entry?</Text>
            <Text style={[type.bodyDefault, styles.secondary, styles.centerText]}>the entry is removed from bridge. the photos stay on your phone.</Text>
            <Group>
              <Row
                label="delete entry"
                destructive
                chevron={false}
                onPress={() => {
                  closeMenu();
                  deleteEntry(entry.id);
                  goBack();
                }}
                last
              />
            </Group>
            <Pressable accessibilityRole="button" onPress={closeMenu} style={styles.cancel}>
              <Text style={[type.bodyRow, styles.secondary]}>cancel</Text>
            </Pressable>
          </View>
        )}
      </Sheet>
    </Screen>
  );
}

function CardRow({ label, value, onPress, divider }: { label: string; value: string; onPress: () => void; divider?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${value}`} onPress={onPress} style={[styles.cardRow, divider && styles.divider]}>
      <Text style={[type.bodyDefault, styles.flex]}>{label}</Text>
      <Text style={type.monoLabel}>{value}</Text>
      <Image source={ICONS.chevronRight20} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  secondary: { color: bridge.labelSecondary },
  tertiary: { color: bridge.labelTertiary },
  centerText: { textAlign: "center" },
  body: { paddingBottom: 24, gap: 24 },
  margin: { paddingHorizontal: BRIDGE_MARGIN },
  more: { flexDirection: "row", gap: 3, height: 44, alignItems: "center" },
  moreDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: bridge.labelPrimary },
  media: { height: MEDIA_HEIGHT, backgroundColor: bridge.bgSurface },
  duration: { position: "absolute", right: 12, bottom: 20, color: bridge.labelPrimary },
  dots: { position: "absolute", bottom: 10, alignSelf: "center", flexDirection: "row", gap: 5 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: bridge.labelTertiary },
  dotOn: { backgroundColor: bridge.labelPrimary },
  info: { paddingHorizontal: BRIDGE_MARGIN, gap: 8 },
  meta: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 20 },
  chip: { height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: bridge.bgRaised, justifyContent: "center" },
  chipText: { fontFamily: "SpaceMono-Regular", fontSize: 11, lineHeight: 15, color: bridge.labelSecondary },
  noPhotos: { borderRadius: 8, backgroundColor: bridge.bgSurface, alignItems: "center", paddingVertical: 28, gap: 12 },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  cardRow: { height: 52, paddingLeft: 16, paddingRight: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  chevron: { width: 20, height: 20 },
  sheetBody: { gap: 16, paddingBottom: 8 },
  cancel: { height: 44, alignItems: "center", justifyContent: "center" },
});
