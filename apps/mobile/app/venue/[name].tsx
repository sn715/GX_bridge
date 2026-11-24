import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { DiaryRow, Screen, ShowRow, TextAction, TopBar } from "../../components/bridge";
import { InfoLine } from "../../components/ShowParts";
import { SHOWS, VENUES } from "../../lib/data";
import { formatShort, formatWeekday, timesInWords } from "../../lib/format";
import { NO_FILTER, useJournal } from "../../lib/journal";
import { BRIDGE_MARGIN, type } from "../../lib/theme";

const PREVIEW = 3;

// 6.6 venue page: the artist page's layout, venue first.
export default function VenueScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const venueName = decodeURIComponent(name);
  const venue = VENUES.find((item) => item.name === venueName) ?? { name: venueName, city: "", distance: "" };
  const { entries, setDiaryFilter } = useJournal();
  const [all, setAll] = useState(false);
  const yours = entries.filter((entry) => entry.venue === venue.name);
  const upcoming = SHOWS.filter((show) => show.venue === venue.name);

  return (
    <Screen tab="social" header={<TopBar />} contentStyle={styles.body}>
      <View style={styles.header}>
        <Text style={type.bigTitle}>{venue.name}</Text>
        {venue.city ? <InfoLine icon="location" text={`${venue.city} · ${venue.distance} away`} /> : null}
        <Text style={type.bodyRow}>{yours.length ? `you have been here ${timesInWords(yours.length)}.` : "you haven't logged a show here yet."}</Text>
      </View>

      {yours.length > 0 ? (
        <View>
          <View style={styles.sectionHeader}>
            <Text style={type.monoSection}>your entries · {yours.length}</Text>
            <TextAction
              label="edit"
              onPress={() => {
                setDiaryFilter({ ...NO_FILTER, venue: venue.name });
                router.push("/diary");
              }}
            />
          </View>
          {(all ? yours : yours.slice(0, PREVIEW)).map((entry) => (
            <DiaryRow key={entry.id} title={entry.artist} meta={`${formatShort(entry.date)} ${entry.date.slice(0, 4)}`} photo={entry.media[0]?.photo ?? null} onPress={() => router.push(`/entry/${entry.id}`)} />
          ))}
          {yours.length > PREVIEW && !all ? (
            <Pressable accessibilityRole="button" onPress={() => setAll(true)}>
              <Text style={type.bodyDefault}>see all {yours.length}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {upcoming.length > 0 ? (
        <View>
          <View style={styles.sectionHeader}>
            <Text style={type.monoSection}>upcoming at {venue.name}</Text>
          </View>
          {upcoming.map((show) => (
            <ShowRow key={show.id} show={show} meta={`${formatWeekday(show.date)} ${show.date.slice(0, 4)}`} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 10, paddingBottom: 32, gap: 40 },
  header: { gap: 12 },
  sectionHeader: { height: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
