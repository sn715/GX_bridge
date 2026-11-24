import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { getInitials } from "../../components/initials";
import { OnboardingScreen, PrimaryButton, SearchBox, SecondaryButton, TertiaryButton } from "../../components/ui";
import { useJournal } from "../../lib/journal";
import { bridge, type } from "../../lib/theme";

// Sample people. Nothing here reads real contacts or sends an invite.
const ON_BRIDGE = [
  { name: "Maya Reyes", handle: "@mayar", artist: "Kali Uchis" },
  { name: "Jordan Lee", handle: "@jordanl", artist: "Djo" },
  { name: "Priya Shah", handle: "@priyas", artist: "Ryan Beatty" },
];
const CONTACTS = ["Ava Kim", "Ben Torres", "Chloe Nguyen"];
// On iOS 18 with limited contacts access, "add more contacts" opens the system picker. The demo adds these instead.
const MORE_CONTACTS = ["Dev Patel", "Lena Ortiz"];

// On a real phone the contacts prompt fires when this step opens, not at launch. People already on bridge come first
// (add), then contacts who aren't (invite), a to z.
export default function FriendsScreen() {
  const { profile } = useJournal();
  const [search, setSearch] = useState("");
  const [tapped, setTapped] = useState<string[]>([]);
  const [showMore, setShowMore] = useState(false);

  const query = search.trim().toLowerCase();
  // People who saw the same artists come first.
  const onBridge = ON_BRIDGE.filter(({ name, handle }) => `${name} ${handle}`.toLowerCase().includes(query)).sort(
    (a, b) => Number(profile.artists.includes(b.artist)) - Number(profile.artists.includes(a.artist)),
  );
  const contacts = [...CONTACTS, ...(showMore ? MORE_CONTACTS : [])]
    .filter((name) => name.toLowerCase().includes(query))
    .sort((a, b) => a.localeCompare(b));
  const done = (name: string) => tapped.includes(name);
  const tap = (name: string) =>
    setTapped((current) => (current.includes(name) ? current.filter((other) => other !== name) : [...current, name]));
  const next = () => router.push("/done");

  return (
    <OnboardingScreen
      title="find your friends"
      subtitle="your diary stays private until you add someone."
      onBack={() => router.back()}
      bodyStyle={styles.body}
      footer={
        <>
          <PrimaryButton label="continue" onPress={next} />
          <TertiaryButton label="skip for now" onPress={next} />
        </>
      }
    >
      <SearchBox placeholder="search contacts or @handle" value={search} onChangeText={setSearch} />

      {onBridge.length > 0 && (
        <View style={styles.sectionOnBridge}>
          <Text style={type.monoSection}>on bridge · {onBridge.length}</Text>
          {onBridge.map(({ name, handle, artist }) => (
            <View key={name} style={styles.person}>
              <Initials name={name} />
              <View style={styles.personText}>
                <Text style={type.bodyRow} numberOfLines={1}>
                  {name}
                </Text>
                <Text style={type.monoMeta} numberOfLines={1}>
                  {profile.artists.includes(artist) ? `also saw ${artist}` : handle}
                </Text>
              </View>
              <SecondaryButton
                label={done(name) ? "added" : "add"}
                accessibilityLabel={`${done(name) ? "Added" : "Add"} ${name}`}
                quiet={done(name)}
                onPress={() => tap(name)}
              />
            </View>
          ))}
        </View>
      )}

      <View style={styles.sectionInvite}>
        {contacts.length > 0 && <Text style={type.monoSection}>invite to bridge</Text>}
        {contacts.map((name) => (
          <View key={name} style={styles.person}>
            <Initials name={name} quiet />
            <View style={styles.personText}>
              <Text style={type.bodyRow} numberOfLines={1}>
                {name}
              </Text>
              <Text style={type.monoMeta}>in your contacts</Text>
            </View>
            {/* On a real phone this opens a prefilled text with their link. It never sends on its own. */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${done(name) ? "Invited" : "Invite"} ${name}`}
              onPress={() => tap(name)}
              style={styles.invite}
            >
              <Text style={[type.bodyRow, done(name) ? styles.invitedText : styles.inviteText]}>{done(name) ? "invited" : "invite"}</Text>
            </Pressable>
          </View>
        ))}
        {!showMore && (
          <Pressable accessibilityRole="button" onPress={() => setShowMore(true)} style={styles.more}>
            <Text style={[type.bodyDefault, styles.moreText]}>don't see someone? add more contacts →</Text>
          </Pressable>
        )}
      </View>
    </OnboardingScreen>
  );
}

function Initials({ name, quiet }: { name: string; quiet?: boolean }) {
  return (
    <View style={[styles.avatar, quiet && styles.avatarQuiet]}>
      <Text style={[type.monoMeta, !quiet && styles.initialsOn]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingTop: 32,
    gap: 12,
  },
  sectionOnBridge: {
    paddingTop: 12,
  },
  sectionInvite: {
    paddingTop: 16,
  },
  person: {
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  personText: {
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: bridge.bgRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarQuiet: {
    backgroundColor: bridge.bgSurface,
  },
  initialsOn: {
    color: bridge.labelPrimary,
  },
  invite: {
    width: 64,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  inviteText: {
    color: bridge.labelSecondary,
  },
  invitedText: {
    color: bridge.labelPrimary,
  },
  more: {
    paddingTop: 10,
    alignSelf: "flex-start",
  },
  moreText: {
    color: bridge.labelSecondary,
  },
});
