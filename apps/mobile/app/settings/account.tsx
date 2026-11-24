import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { Avatar, Group, ICONS, Row, Sheet } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { useJournal } from "../../lib/journal";
import { bridge, type } from "../../lib/theme";

const formatPhone = (digits: string) => (digits.length === 10 ? `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : "add");

// 9.2 account. Name, handle and photo are edited in 7.6. Delete account is the only red label in the product.
export default function AccountSettings() {
  const { profile, signOut } = useJournal();
  const [confirm, setConfirm] = useState<"sign out" | "delete" | null>(null);

  const leave = () => {
    setConfirm(null);
    signOut();
    if (router.canDismiss()) router.dismissAll();
    router.replace("/welcome");
  };

  return (
    <SettingsScreen title="account">
      <Group>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => router.push("/you/edit")} style={styles.profileRow}>
          <Avatar name={profile.name || profile.handle} size={40} photoUri={profile.photoUri} />
          <View style={styles.flex}>
            <Text style={type.bodyRow}>{profile.name}</Text>
            <Text style={type.monoMeta}>@{profile.handle}</Text>
          </View>
          <Image source={ICONS.chevronRight} style={styles.icon24} />
        </Pressable>
      </Group>
      <Group label="sign in" footer="bridge signs you in with a code by text. there is no password.">
        <Row label="phone number" value={formatPhone(profile.phone)} chevron last />
      </Group>
      <Group>
        <Row label="sign out" chevron={false} onPress={() => setConfirm("sign out")} last />
      </Group>
      <Group footer="your entries and account are removed from bridge. the photos stay on your phone.">
        <Row label="delete account" destructive chevron={false} onPress={() => setConfirm("delete")} last />
      </Group>

      <Sheet visible={confirm !== null} onClose={() => setConfirm(null)}>
        <View style={styles.sheet}>
          <Text style={[type.headingCard, styles.center]}>{confirm === "delete" ? "delete your account?" : "sign out of bridge?"}</Text>
          <Text style={[type.bodyDefault, styles.secondary, styles.center]}>
            {confirm === "delete" ? "this can't be undone. the photos stay on your phone." : "your diary is kept. sign back in with your number."}
          </Text>
          <Group>
            <Row label={confirm === "delete" ? "delete account" : "sign out"} destructive={confirm === "delete"} chevron={false} onPress={leave} last />
          </Group>
          <Pressable accessibilityRole="button" onPress={() => setConfirm(null)} style={styles.cancel}>
            <Text style={[type.bodyRow, styles.secondary]}>cancel</Text>
          </Pressable>
        </View>
      </Sheet>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  secondary: { color: bridge.labelSecondary },
  icon24: { width: 24, height: 24 },
  profileRow: { minHeight: 70, paddingLeft: 16, paddingRight: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  sheet: { gap: 16, paddingBottom: 8 },
  cancel: { height: 44, alignItems: "center", justifyContent: "center" },
});
