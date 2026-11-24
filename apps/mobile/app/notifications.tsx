import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { Avatar, OfflineLine, Photo, Screen, Segmented, ShowRow } from "../components/bridge";
import { SecondaryButton } from "../components/ui";
import { IMAGES, personById, PhotoSource, REQUESTS, showById } from "../lib/data";
import { useJournal } from "../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../lib/theme";

type Update = { id: string; personId: string; text: string; meta: string; photo: PhotoSource; unread: boolean; href: string };

const UPDATES: Update[] = [
  { id: "tag", personId: "maya", text: "Maya tagged you in Kali Uchis", meta: "intuit dome · sep 1 · 2h", photo: { image: IMAGES.kali }, unread: true, href: "/person/maya" },
  { id: "logged", personId: "jordan", text: "Jordan logged a show you were at", meta: "the greek theater · sep 28 · 1d", photo: { image: IMAGES.ryanHero }, unread: false, href: "/show/ryan-greek" },
];
const NEW_SHOWS = ["djo-fonda", "ryan-palladium"];

// 11 · notifications: 11.1 requests and 11.2 updates.
export default function NotificationsScreen() {
  const { friends, toggleFriend, offline } = useJournal();
  const [tab, setTab] = useState<"requests" | "updates">("requests");
  const [ignored, setIgnored] = useState<string[]>([]);
  const pending = REQUESTS.filter((id) => !friends.includes(id) && !ignored.includes(id)).map((id) => personById(id)!);
  const accepted = REQUESTS.filter((id) => friends.includes(id)).map((id) => personById(id)!);

  return (
    <Screen tab="notifications" contentStyle={styles.body}>
      <Text style={[type.displayTitle, styles.title]}>notifications</Text>
      <Segmented
        size="small"
        value={tab}
        onChange={setTab}
        options={[
          { value: "requests", label: `requests · ${pending.length}` },
          { value: "updates", label: `updates · ${NEW_SHOWS.length + UPDATES.length - 1}` },
        ]}
      />
      {offline ? <OfflineLine text="offline · showing what came in before" /> : null}

      {tab === "requests" ? (
        <>
          {pending.length > 0 ? (
            <View>
              <Rule label={`new · ${pending.length}`} />
              {pending.map((person) => (
                <View key={person.id} style={styles.row}>
                  <View style={styles.unread} />
                  <Pressable accessibilityRole="button" accessibilityLabel={person.name} onPress={() => router.push(`/person/${person.id}`)} style={styles.person}>
                    <Avatar name={person.name} size={40} />
                    <View style={styles.flex}>
                      <Text style={type.bodyRow}>{person.name}</Text>
                      <Text style={type.monoMeta}>{person.shared}</Text>
                    </View>
                  </Pressable>
                  <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel={`Ignore ${person.name}`} onPress={() => setIgnored([...ignored, person.id])}>
                    <Text style={[type.bodyRow, styles.secondary]}>ignore</Text>
                  </Pressable>
                  <SecondaryButton label="accept" onPress={() => toggleFriend(person.id)} disabled={offline} />
                </View>
              ))}
            </View>
          ) : null}
          <View>
            <Rule label="earlier" />
            {[...accepted.map((person) => ({ id: person.id, name: person.name, text: `you and ${person.name} are now friends`, meta: "just now" })), { id: "ava", name: "Ava Kim", text: "Ava Kim accepted your request", meta: "2d" }, { id: "noor", name: "Noor Haddad", text: "you and Noor Haddad are now friends", meta: "oct 3" }].map((item) => (
              <Pressable key={item.text} accessibilityRole="button" onPress={() => router.push(`/person/${item.id}`)} style={styles.row}>
                <View style={styles.unreadSpace} />
                <Avatar name={item.name} size={40} />
                <View style={styles.flex}>
                  <Text style={type.bodyDefault}>{item.text}</Text>
                  <Text style={type.monoMeta}>{item.meta}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <>
          <View>
            <Rule label="new shows · artists you have seen" />
            {NEW_SHOWS.map((id) => (
              <ShowRow key={id} show={showById(id)!} />
            ))}
          </View>
          <View>
            <Rule label="from friends" />
            {UPDATES.map((update) => (
              <Pressable key={update.id} accessibilityRole="button" accessibilityLabel={update.text} onPress={() => router.push(update.href as never)} style={styles.row}>
                {update.unread ? <View style={styles.unread} /> : <View style={styles.unreadSpace} />}
                <Avatar name={personById(update.personId)!.name} size={40} />
                <View style={styles.flex}>
                  <Text style={type.bodyDefault}>{update.text}</Text>
                  <Text style={type.monoMeta}>{update.meta}</Text>
                </View>
                <Photo source={update.photo} radius={4} style={styles.thumb} />
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function Rule({ label }: { label: string }) {
  return (
    <View style={styles.rule}>
      <Text style={type.monoSection}>{label}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  secondary: { color: bridge.labelSecondary },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 48, paddingBottom: 24, gap: 16 },
  title: { paddingBottom: 8 },
  rule: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 8, paddingBottom: 8 },
  line: { flex: 1, height: 1, backgroundColor: bridge.separator },
  row: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, marginLeft: -14 },
  person: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  unread: { width: 6, height: 6, borderRadius: 3, backgroundColor: bridge.labelPrimary },
  unreadSpace: { width: 6 },
  thumb: { width: 48, height: 48, backgroundColor: bridge.bgRaised },
});
