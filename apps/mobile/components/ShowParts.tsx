import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { Avatar, ICONS } from "./bridge";
import { Person } from "../lib/data";
import { bridge, bridgeFonts, type } from "../lib/theme";

// Pieces shared by the show, artist and venue pages (6.4 – 6.6).

export function TourTag({ label }: { label: string }) {
  return (
    <View style={styles.tour}>
      <Image source={ICONS.liveDot} style={styles.liveDot} />
      <Text style={[type.monoLabel, styles.primary]}>{label}</Text>
    </View>
  );
}

export function InfoLine({ icon, text }: { icon: "location" | "date"; text: string }) {
  return (
    <View style={styles.info}>
      <Image source={ICONS[icon]} style={styles.infoIcon} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

// Overlapping 32pt avatars, then who they are.
export function PeopleRow({ people, line }: { people: Person[]; line: string }) {
  return (
    <View style={styles.people}>
      <View style={styles.stack}>
        {people.map((person, index) => (
          <Pressable key={person.id} accessibilityRole="button" accessibilityLabel={person.name} onPress={() => router.push(`/person/${person.id}`)} style={index > 0 && styles.overlap}>
            <Avatar name={person.name} size={32} ring />
          </Pressable>
        ))}
      </View>
      <Text style={[type.bodyDefault, styles.secondary, styles.flex]}>{line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  tour: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: bridge.labelTertiary,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: { width: 6, height: 6 },
  info: { flexDirection: "row", alignItems: "center", gap: 10 },
  infoIcon: { width: 16, height: 16 },
  infoText: { fontFamily: bridgeFonts.mono, fontSize: 15, lineHeight: 19, color: bridge.labelPrimary },
  people: { flexDirection: "row", alignItems: "center", gap: 12 },
  stack: { flexDirection: "row" },
  overlap: { marginLeft: -8 },
});
