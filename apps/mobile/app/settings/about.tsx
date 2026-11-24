import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { Group, Row } from "../../components/bridge";
import { SettingsScreen } from "../../components/SettingsScreen";
import { Permission, useJournal } from "../../lib/journal";
import { type } from "../../lib/theme";

const PERMISSIONS: Permission[] = ["camera", "photos", "location", "contacts"];

// 9.8 about. The wordmark is the onboarding lockup.
export default function AboutSettings() {
  const { offline, setOffline, denied, setDenied } = useJournal();
  return (
    <SettingsScreen title="about">
      <Group>
        <View style={styles.lockupCard}>
          <View style={styles.lockup}>
            <Image source={require("../../assets/images/logo.svg")} style={styles.logo} />
            <Text style={styles.wordmark}>bridge</Text>
          </View>
          <Text style={type.monoMeta}>version 1.0 (12)</Text>
        </View>
      </Group>
      <Group>
        <Row label="terms" onPress={() => undefined} />
        <Row label="privacy policy" onPress={() => undefined} />
        <Row label="acknowledgements" onPress={() => undefined} />
        <Row label="send feedback" onPress={() => undefined} last />
      </Group>
      {/* Not in the designs: switches for showing section 10's system states in the demo. */}
      <Group label="demo" footer="for walking through the offline and permission-denied states. not part of the app.">
        <Row label="pretend to be offline" toggle={{ value: offline, onChange: setOffline }} />
        {PERMISSIONS.map((permission, index) => (
          <Row
            key={permission}
            label={`deny ${permission}`}
            toggle={{ value: denied.includes(permission), onChange: (value) => setDenied(permission, value) }}
            last={index === PERMISSIONS.length - 1}
          />
        ))}
      </Group>
    </SettingsScreen>
  );
}

const styles = StyleSheet.create({
  lockupCard: { paddingTop: 32, paddingBottom: 32, alignItems: "center", gap: 12 },
  lockup: { flexDirection: "row", alignItems: "center", gap: 24 },
  logo: { width: 39.461, height: 24 },
  wordmark: { fontFamily: "NeueHaasDisplay-Roman", fontSize: 28, lineHeight: 30, color: "#f2f2f4" },
});
