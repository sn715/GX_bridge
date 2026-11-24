import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DiaryRow, goBack, ICONS, OfflineLine, Photo, Screen, SectionLabel, TopBar } from "../../components/bridge";
import { InfoLine, PeopleRow, TourTag } from "../../components/ShowParts";
import { PrimaryButton } from "../../components/ui";
import { IMAGES, PAST_SHOWS, personById, PhotoSource, SETLISTS, showById } from "../../lib/data";
import { formatLong, formatWeekday, formatWithYear, parseDate } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { useScreenWidth } from "../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// Public entries on a past show page: other people's photos from that night.
const PUBLIC_PHOTOS: PhotoSource[] = [{ image: IMAGES.ryan }, { image: IMAGES.sabrina }, { image: IMAGES.lorde }, { image: IMAGES.kali }, { image: IMAGES.stage }, { image: IMAGES.djo }];
const SETLIST_PREVIEW = 5;

// 6.4a show page · past and 6.4b · upcoming.
export default function ShowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const upcoming = showById(id);
  const past = PAST_SHOWS.find((show) => show.id === id);
  if (upcoming) return <UpcomingShow id={id} />;
  if (past) return <PastShow id={id} />;
  return <Screen tab="social" header={<TopBar />}>{null}</Screen>;
}

function PastShow({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const width = useScreenWidth();
  const { entries, startDraft } = useJournal();
  const show = PAST_SHOWS.find((item) => item.id === id)!;
  const [allSongs, setAllSongs] = useState(false);
  const logged = entries.find((entry) => entry.artist === show.artist && entry.date === show.date);
  const setlist = SETLISTS[show.artist];
  const songs = setlist ? [...setlist.main, ...setlist.encore] : [];
  const friends = show.friendsThere.map((personId) => personById(personId)!);
  const hero = logged?.media[0]?.photo ?? PUBLIC_PHOTOS[0];
  const tile = (width - BRIDGE_MARGIN * 2 - 8) / 3;

  const logThis = () => {
    if (logged) return router.push(`/entry/${logged.id}`);
    startDraft({ artist: show.artist, venue: show.venue, city: show.city, date: parseDate(show.date) });
    router.push("/log/media");
  };

  return (
    <Screen tab="social" safeTop={false} contentStyle={styles.pastBody}>
      {/* Hero is the top public photo from the night. */}
      <Photo source={hero} style={styles.hero}>
        <View style={[styles.heroBar, { top: insets.top + 4 }]}>
          <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={styles.heroBack}>
            <Image source={ICONS.back} style={styles.icon24} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={logged ? "Open your entry" : "Log this show"} onPress={logThis} style={styles.logButton}>
            <Text style={[type.bodyDefault, styles.onAccent]}>{logged ? "your entry" : "log this show"}</Text>
          </Pressable>
        </View>
      </Photo>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={type.bigTitle}>{show.artist}</Text>
          {show.tour ? <TourTag label={show.tour} /> : null}
          <View style={styles.infoLines}>
            <InfoLine icon="location" text={`${show.venue} · ${show.city}`} />
            <InfoLine icon="date" text={`${formatLong(show.date)} · 8:00 pm`} />
          </View>
        </View>

        {friends.length > 0 ? (
          <View style={styles.section}>
            <Text style={type.monoSection}>friends there</Text>
            <PeopleRow people={friends} line={`${joinNames(friends.map((person) => person.name.split(" ")[0]))} logged this`} />
          </View>
        ) : null}

        {songs.length > 0 ? (
          <View>
            <Text style={type.monoSection}>setlist · {songs.length} songs</Text>
            {(allSongs ? songs : songs.slice(0, SETLIST_PREVIEW)).map((song, index) => (
              <View key={song} style={styles.song}>
                <Text style={[type.monoMeta, styles.songNumber]}>{String(index + 1).padStart(2, "0")}</Text>
                <Text style={type.bodyRow}>{song}</Text>
              </View>
            ))}
            {songs.length > SETLIST_PREVIEW ? (
              <Pressable accessibilityRole="button" onPress={() => setAllSongs((current) => !current)} style={styles.seeAll}>
                <Text style={type.bodyDefault}>{allSongs ? "show less" : `see all ${songs.length}`}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={type.monoSection}>public entries · {show.publicEntries}</Text>
          <View style={styles.grid}>
            {PUBLIC_PHOTOS.map((photo, index) => (
              <Photo key={index} source={photo} radius={4} style={{ width: tile, height: tile }} />
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

function UpcomingShow({ id }: { id: string }) {
  const show = showById(id)!;
  const { entries, savedShows, toggleSavedShow, offline } = useJournal();
  const saved = savedShows.includes(show.id);
  const friends = show.friendsGoing.map((personId) => personById(personId)!);
  const yours = entries.filter((entry) => entry.artist === show.artist);

  return (
    // No hero photo: nobody has been to it yet.
    <Screen
      tab="social"
      header={<TopBar />}
      footer={
        <View style={styles.pinned}>
          <PrimaryButton label={saved ? "saved" : "save"} onPress={() => toggleSavedShow(show.id)} />
        </View>
      }
      contentStyle={styles.upcomingBody}
    >
      <View style={styles.header}>
        <Text style={type.bigTitle}>{show.artist}</Text>
        {show.tour ? <TourTag label={show.tour} /> : null}
        <View style={styles.infoLines}>
          <InfoLine icon="location" text={`${show.venue} · ${show.distance} away`} />
          <InfoLine icon="date" text={`${formatWeekday(show.date)} · ${show.time}`} />
        </View>
      </View>
      {offline ? <OfflineLine text="offline · showing the last saved details" /> : null}

      {friends.length > 0 ? (
        <View style={styles.section}>
          <Text style={type.monoSection}>friends going</Text>
          <PeopleRow people={friends} line={`${joinNames(friends.map((person) => person.name.split(" ")[0]))} ${friends.length === 1 ? "is" : "are"} going`} />
        </View>
      ) : null}

      {yours.length > 0 ? (
        <View>
          <SectionLabel label={`your entries · ${yours.length}`} />
          {yours.slice(0, 3).map((entry) => (
            <DiaryRow key={entry.id} title={entry.venue} meta={formatWithYear(entry.date)} photo={entry.media[0]?.photo ?? null} onPress={() => router.push(`/entry/${entry.id}`)} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const joinNames = (names: string[]) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

const styles = StyleSheet.create({
  icon24: { width: 24, height: 24 },
  onAccent: { color: bridge.accentOn },
  pastBody: { paddingBottom: 32 },
  hero: { height: 360 },
  heroBar: { position: "absolute", left: BRIDGE_MARGIN, right: BRIDGE_MARGIN, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroBack: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(18,18,20,0.4)", alignItems: "center", justifyContent: "center" },
  logButton: { height: 40, paddingHorizontal: 20, borderRadius: 999, backgroundColor: bridge.accent, justifyContent: "center" },
  content: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 24, gap: 40 },
  upcomingBody: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 10, paddingBottom: 32, gap: 40 },
  header: { gap: 12 },
  infoLines: { gap: 8 },
  section: { gap: 12 },
  song: { height: 50, flexDirection: "row", alignItems: "center", gap: 16, borderBottomWidth: 1, borderBottomColor: bridge.separator },
  songNumber: { width: 16 },
  seeAll: { paddingTop: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  pinned: { alignItems: "center", paddingTop: 16, paddingBottom: 16, borderTopWidth: 1, borderTopColor: bridge.separator },
});
