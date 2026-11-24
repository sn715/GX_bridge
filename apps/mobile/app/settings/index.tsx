import { router } from "expo-router";

import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { useJournal } from "../../lib/journal";

// 9.1 settings. Grouped by what each row changes: you, then this phone. Every row shows its current value.
export default function SettingsHome() {
  const { profile, settings } = useJournal();
  const notificationsOn = Object.values(settings.notifications).filter(Boolean).length;
  return (
    <SettingsScreen title="settings">
      <Group label="you">
        <Row label="account" value={`@${profile.handle}`} onPress={() => router.push("/settings/account")} />
        <Row label="privacy" value={settings.defaultVisibility} onPress={() => router.push("/settings/privacy")} last />
      </Group>
      <Group label="this phone">
        <Row label="storage" value={settings.keepOriginals ? "4.2 gb" : "1.1 gb"} onPress={() => router.push("/settings/storage")} />
        <Row label="connected accounts" value={settings.appleMusic ? "2 services" : "Spotify"} onPress={() => router.push("/settings/connected")} />
        <Row label="notifications" value={`${notificationsOn} on`} onPress={() => router.push("/settings/notifications")} />
        <Row label="appearance" value={settings.appearance} onPress={() => router.push("/settings/appearance")} last />
      </Group>
      <Group>
        <Row label="about" value="1.0" onPress={() => router.push("/settings/about")} last />
      </Group>
    </SettingsScreen>
  );
}
