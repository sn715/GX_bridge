import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { Settings, useJournal } from "../../lib/journal";

type Key = keyof Settings["notifications"];

// One line under each toggle says when it fires, in plain words.
const ROWS: { key: Key; label: string; when: string }[] = [
  { key: "showReminders", label: "show reminders", when: "the day of a show you're going to" },
  { key: "buddyTags", label: "buddy tags", when: "when someone tags you in their entry" },
  { key: "mediaSuggestions", label: "media suggestions", when: "when someone at the same show has photos for you" },
  { key: "recap", label: "recap", when: "when your year in shows is ready" },
  { key: "nearbyDigest", label: "weekly nearby digest", when: "shows near you, once a week" },
];

// 9.6 notifications.
export default function NotificationSettings() {
  const { settings, updateSettings } = useJournal();
  return (
    <SettingsScreen title="notifications">
      <Group label="send me">
        {ROWS.map((row, index) => (
          <Row
            key={row.key}
            label={row.label}
            sublabel={row.when}
            toggle={{ value: settings.notifications[row.key], onChange: (value) => updateSettings({ notifications: { ...settings.notifications, [row.key]: value } }) }}
            last={index === ROWS.length - 1}
          />
        ))}
      </Group>
    </SettingsScreen>
  );
}
