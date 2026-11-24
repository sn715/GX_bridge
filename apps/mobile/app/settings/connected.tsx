import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { useJournal } from "../../lib/journal";

// 9.5 connected accounts. Connect is a text action so each row stays one line.
export default function ConnectedSettings() {
  const { settings, updateSettings, offline } = useJournal();
  return (
    <SettingsScreen title="connected accounts">
      <Group label="streaming" footer="bridge reads your top artists. it does not post or play anything.">
        <Row label="Spotify" value="connected" onPress={() => undefined} />
        <Row
          label="Apple Music"
          value={settings.appleMusic ? "connected" : undefined}
          // Connecting streaming needs a connection (10.1 offline rules).
          action={settings.appleMusic ? undefined : offline ? "offline" : "connect"}
          chevron={settings.appleMusic}
          onPress={offline && !settings.appleMusic ? undefined : () => updateSettings({ appleMusic: !settings.appleMusic })}
          last
        />
      </Group>
      <Group label="setlists" footer="setlists are fetched when you log a show.">
        <Row label="setlist.fm" value="source" onPress={() => undefined} last />
      </Group>
      <Group label="calendar" footer="shows you are going to can be added to your calendar.">
        <Row label="calendar access" value="allowed" onPress={() => undefined} last />
      </Group>
    </SettingsScreen>
  );
}
