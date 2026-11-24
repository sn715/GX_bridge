import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { Visibility } from "../../lib/data";
import { Settings, useJournal } from "../../lib/journal";

const VISIBILITIES: Visibility[] = ["private", "friends", "public"];
const AUDIENCES: Settings["whoCanTag"][] = ["friends", "everyone", "no one"];
const next = <T,>(options: T[], current: T) => options[(options.indexOf(current) + 1) % options.length];

// 9.3 privacy. Private by default, shared on purpose. Each value row steps through its options on tap.
export default function PrivacySettings() {
  const { profile, settings, updateSettings } = useJournal();
  return (
    <SettingsScreen title="privacy">
      <Group label="your entries" footer="new entries start here. any single entry can be changed on its own.">
        <Row label="default visibility" value={settings.defaultVisibility} onPress={() => updateSettings({ defaultVisibility: next(VISIBILITIES, settings.defaultVisibility) })} last />
      </Group>
      <Group label="other people">
        <Row label="who can tag you" value={settings.whoCanTag} onPress={() => updateSettings({ whoCanTag: next(AUDIENCES, settings.whoCanTag) })} />
        <Row label="who can suggest media" value={settings.whoCanSuggest} onPress={() => updateSettings({ whoCanSuggest: next(AUDIENCES, settings.whoCanSuggest) })} />
        <Row label="blocked accounts" value="none" onPress={() => undefined} last />
      </Group>
      <Group label="finding you">
        <Row
          label="discoverable by username"
          sublabel={`people can find you by searching @${profile.handle}`}
          toggle={{ value: settings.discoverable, onChange: (discoverable) => updateSettings({ discoverable }) }}
          last
        />
      </Group>
    </SettingsScreen>
  );
}
