import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DiaryRow, goBack, ICONS, Photo, Screen, ShowRow, TextAction } from "../../components/bridge";
import { TourTag } from "../../components/ShowParts";
import { IMAGES, SHOWS } from "../../lib/data";
import { formatShort, formatWeekday, timesInWords } from "../../lib/format";
import { NO_FILTER, useJournal } from "../../lib/journal";
import { BRIDGE_MARGIN, type } from "../../lib/theme";

// 6.5 artist page. The hero is your own latest photo of them.
export default function ArtistScreen() {
  const insets = useSafeAreaInsets();
  const { name } = useLocalSearchParams<{ name: string }>();
  const artist = decodeURIComponent(name);
  const { entries, setDiaryFilter } = useJournal();
  const yours = entries.filter((entry) => entry.artist === artist);
  const upcoming = SHOWS.filter((show) => show.artist === artist);
  const tour = upcoming.find((show) => show.tour)?.tour;
  const first = yours[yours.length - 1];
  const hero = yours.find((entry) => entry.media.length)?.media[0].photo ?? { image: IMAGES.stage };

  return (
    <Screen tab="social" safeTop={false} contentStyle={styles.body}>
      <Photo source={hero} style={styles.hero}>
        <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={[styles.back, { top: insets.top + 4 }]}>
          <Image source={ICONS.back} style={styles.icon24} />
        </Pressable>
      </Photo>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={type.bigTitle}>{artist}</Text>
          {tour ? <TourTag label={`on tour · ${tour}`} /> : null}
          <Text style={type.bodyRow}>{yours.length ? `you have seen them ${timesInWords(yours.length)}.` : "you haven't logged them yet."}</Text>
          {first ? (
            <Text style={type.monoMeta}>
              first at {first.venue} · {formatShort(first.date).split(" ")[0]} {first.date.slice(0, 4)}
            </Text>
          ) : null}
        </View>

        {yours.length > 0 ? (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={type.monoSection}>your entries · {yours.length}</Text>
              {/* "edit" opens the diary filtered to this artist, where each entry can be changed. */}
              <TextAction
                label="edit"
                onPress={() => {
                  setDiaryFilter({ ...NO_FILTER, artist });
                  router.push("/diary");
                }}
              />
            </View>
            {yours.map((entry) => (
              <DiaryRow key={entry.id} title={entry.venue} meta={formatShort(entry.date) + " " + entry.date.slice(0, 4)} photo={entry.media[0]?.photo ?? null} onPress={() => router.push(`/entry/${entry.id}`)} />
            ))}
          </View>
        ) : null}

        {upcoming.length > 0 ? (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={type.monoSection}>upcoming near you</Text>
            </View>
            {upcoming.map((show) => (
              <ShowRow key={show.id} show={show} title={show.venue} meta={formatWeekday(show.date) + " " + show.date.slice(0, 4)} />
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon24: { width: 24, height: 24 },
  body: { paddingBottom: 32 },
  hero: { height: 320 },
  back: { position: "absolute", left: BRIDGE_MARGIN, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(18,18,20,0.4)", alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 24, gap: 34 },
  header: { gap: 10 },
  sectionHeader: { height: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
