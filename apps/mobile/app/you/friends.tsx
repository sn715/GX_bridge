import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { Avatar, ICONS, noWebOutline, OfflineLine, Screen, Segmented, TextAction, TopBar } from "../../components/bridge";
import { PermissionSheet } from "../../components/PermissionSheet";
import { SecondaryButton } from "../../components/ui";
import { PEOPLE, REQUESTS } from "../../lib/data";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// 7.3 friends, with 10.1's friends / requests control. Friends are mutual; each row says what you share.
export default function FriendsScreen() {
  const { friends, toggleFriend, offline, denied } = useJournal();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"friends" | "requests">("friends");
  const [permission, setPermission] = useState<"contacts" | null>(null);
  const [findOpen, setFindOpen] = useState(false);

  const q = query.trim().toLowerCase().replace(/^@/, "");
  const matches = (person: (typeof PEOPLE)[number]) => !q || person.name.toLowerCase().includes(q) || person.handle.includes(q);
  const mine = PEOPLE.filter((person) => friends.includes(person.id) && matches(person));
  const requests = PEOPLE.filter((person) => REQUESTS.includes(person.id) && !friends.includes(person.id));
  const suggestions = PEOPLE.filter((person) => !friends.includes(person.id) && !REQUESTS.includes(person.id) && matches(person));
  const list = tab === "friends" ? mine : requests.filter(matches);

  const findFriends = () => (denied.includes("contacts") ? setPermission("contacts") : setFindOpen(true));

  return (
    <Screen tab="profile" header={<TopBar right={<TextAction label="find friends" onPress={findFriends} />} />} contentStyle={styles.body}>
      <View style={styles.titleBlock}>
        <Text style={type.displayTitle}>friends</Text>
        {offline ? <OfflineLine text="offline · showing your last saved list" /> : null}
      </View>
      <View style={styles.controls}>
        <Segmented
          size="small"
          value={tab}
          onChange={setTab}
          options={[
            { value: "friends", label: `friends · ${friends.length}` },
            { value: "requests", label: `requests · ${requests.length}` },
          ]}
        />
        <View style={styles.search}>
          <Image source={ICONS.search} style={styles.searchIcon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="search friends"
            placeholderTextColor={bridge.labelSecondary}
            selectionColor={bridge.accent}
            autoCapitalize="none"
            accessibilityLabel="search friends"
            style={[type.bodyDefault, styles.searchInput, noWebOutline]}
          />
        </View>
      </View>

      <View>
        {list.map((person) => (
          <View key={person.id} style={styles.row}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${person.name}, ${person.shared}`} onPress={() => router.push(`/person/${person.id}`)} style={styles.person}>
              <Avatar name={person.name} size={40} />
              <View style={styles.flex}>
                <Text style={type.bodyRow}>{person.name}</Text>
                <Text style={type.monoMeta}>{person.shared}</Text>
              </View>
              {tab === "friends" ? <Image source={ICONS.chevronRight} style={styles.icon24} /> : null}
            </Pressable>
            {tab === "requests" ? <SecondaryButton label="accept" onPress={() => toggleFriend(person.id)} disabled={offline} /> : null}
          </View>
        ))}
        {list.length === 0 ? <Text style={[type.bodyDefault, styles.secondary]}>{tab === "requests" ? "no requests right now." : q ? "no friends match that." : "no friends yet."}</Text> : null}
      </View>

      {findOpen || (q && suggestions.length > 0) ? (
        <View style={styles.suggestions}>
          <Text style={type.monoSection}>people you may know</Text>
          {suggestions.map((person) => (
            <View key={person.id} style={styles.row}>
              <Avatar name={person.name} size={40} quiet />
              <View style={styles.flex}>
                <Text style={type.bodyRow}>{person.name}</Text>
                <Text style={type.monoMeta}>@{person.handle}</Text>
              </View>
              <SecondaryButton label="add" onPress={() => toggleFriend(person.id)} disabled={offline} />
            </View>
          ))}
          {suggestions.length === 0 ? <Text style={[type.bodyDefault, styles.secondary]}>everyone in your contacts is already here.</Text> : null}
        </View>
      ) : null}

      <PermissionSheet permission={permission} onClose={() => setPermission(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  secondary: { color: bridge.labelSecondary },
  icon24: { width: 24, height: 24 },
  body: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 8, paddingBottom: 32, gap: 24 },
  titleBlock: { gap: 24 },
  controls: { gap: 16 },
  search: { height: 44, paddingHorizontal: 14, borderRadius: 8, backgroundColor: bridge.bgSurface, flexDirection: "row", alignItems: "center", gap: 10 },
  searchIcon: { width: 16, height: 16 },
  searchInput: { flex: 1, height: 44 },
  row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12 },
  person: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  suggestions: { gap: 8 },
});
