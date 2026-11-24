import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { Settings, useJournal } from "../../lib/journal";

const OPTIONS: { value: Settings["appearance"]; label: string; sub?: string }[] = [
  { value: "system", label: "system", sub: "matches your phone" },
  { value: "light", label: "light" },
  { value: "dark", label: "dark" },
];

// 9.7 appearance. The selected row carries a check, so state never relies on colour alone.
// Only the dark theme is designed, so the choice is saved but the app stays dark for now.
export default function AppearanceSettings() {
  const { settings, updateSettings } = useJournal();
  return (
    <SettingsScreen title="appearance">
      <Group footer={settings.appearance === "dark" ? "bridge is designed dark first." : "bridge is designed dark first. light is on its way."}>
        {OPTIONS.map((option, index) => (
          <Row
            key={option.value}
            label={option.label}
            sublabel={option.sub}
            checked={settings.appearance === option.value}
            chevron={false}
            onPress={() => updateSettings({ appearance: option.value })}
            last={index === OPTIONS.length - 1}
          />
        ))}
      </Group>
    </SettingsScreen>
  );
}
