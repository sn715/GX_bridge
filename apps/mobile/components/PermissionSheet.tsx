import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { Sheet } from "./bridge";
import { PrimaryButton, TertiaryButton } from "./ui";
import { Permission, useJournal } from "../lib/journal";
import { type } from "../lib/theme";

// 10.2 permission denied: one template, four versions. Each says what stops working and what still does.
const COPY: Record<Permission, { icon: number; title: string; body: string }> = {
  camera: {
    icon: require("../assets/images/ui/perm-camera.svg"),
    title: "camera is off for bridge",
    body: "recording at a show needs camera access. photos and video can still come from your library.",
  },
  photos: {
    icon: require("../assets/images/ui/perm-photos.svg"),
    title: "bridge cannot see your photos",
    body: "entries cannot pull media from your camera roll. you can still log the show and write about it.",
  },
  location: {
    icon: require("../assets/images/ui/perm-location.svg"),
    title: "location is off",
    body: "nearby shows and venue suggestions need your location. you can still search for shows by name.",
  },
  contacts: {
    icon: require("../assets/images/ui/perm-contacts.svg"),
    title: "contacts are off",
    body: "friends already on bridge cannot be found from your contacts. you can still search by @handle.",
  },
};

export function PermissionSheet({ permission, onClose }: { permission: Permission | null; onClose: () => void }) {
  const { setDenied } = useJournal();
  const copy = permission ? COPY[permission] : null;
  return (
    <Sheet visible={!!permission} onClose={onClose}>
      {copy ? (
        <View style={styles.body}>
          <Image source={copy.icon} style={styles.icon} />
          <Text style={[type.headingCard, styles.center]}>{copy.title}</Text>
          <Text style={[type.bodyDefault, styles.secondary, styles.center]}>{copy.body}</Text>
          <PrimaryButton
            label="open settings"
            fill
            onPress={() => {
              // The demo has no system settings to open, so this stands in for turning the permission back on.
              setDenied(permission!, false);
              onClose();
            }}
          />
          <TertiaryButton label="not now" fill onPress={onClose} />
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: "center", gap: 16, paddingTop: 8, paddingBottom: 12 },
  icon: { width: 32, height: 32 },
  center: { textAlign: "center", alignSelf: "stretch" },
  secondary: { color: "#9a9aa0" },
});
