import { StyleSheet, Text, View } from "react-native";

import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { plural } from "../../lib/format";
import { useJournal } from "../../lib/journal";
import { type } from "../../lib/theme";

// 9.4 storage. Backup is off by default; wi-fi only stays disabled until backup is on.
export default function StorageSettings() {
  const { entries, settings, updateSettings } = useJournal();
  const photos = entries.reduce((total, entry) => total + entry.media.filter((item) => item.kind === "photo").length, 0);
  const videos = entries.reduce((total, entry) => total + entry.media.filter((item) => item.kind === "video").length, 0);
  return (
    <SettingsScreen title="storage">
      <Group label="on this phone">
        <View style={styles.summary}>
          <Text style={type.headingStat}>{settings.keepOriginals ? "4.2 gb" : "1.1 gb"}</Text>
          <Text style={type.monoMeta}>
            {plural(entries.length, "show")} · {plural(photos, "photo")} · {plural(videos, "video")}
          </Text>
        </View>
      </Group>
      <Group label="originals">
        <Row label="keep originals" sublabel="full-resolution files stay on this phone" toggle={{ value: settings.keepOriginals, onChange: (keepOriginals) => updateSettings({ keepOriginals }) }} last />
      </Group>
      <Group label="backup">
        <Row
          label="upload to cloud"
          sublabel={settings.backup ? "on. new entries back up as you log them." : "off. everything stays on this phone."}
          toggle={{ value: settings.backup, onChange: (backup) => updateSettings({ backup }) }}
        />
        <Row label="wi-fi only" sublabel="applies when backup is on" toggle={{ value: settings.wifiOnly, onChange: (wifiOnly) => updateSettings({ wifiOnly }), disabled: !settings.backup }} last />
      </Group>
      <Group>
        {/* Opens 5.3 storage manager, which isn't designed yet. */}
        <Row label="manage storage" value="soon" chevron={false} last />
      </Group>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  summary: { padding: 16, gap: 4 },
});
