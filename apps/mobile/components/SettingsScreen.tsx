import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Screen, Title, TopBar } from "./bridge";
import { BRIDGE_MARGIN } from "../lib/theme";

// Every settings page: back, a 28pt title, then grouped cards 40pt apart. The you tab stays lit.
export function SettingsScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Screen tab="profile" header={<TopBar />} contentStyle={styles.body}>
      <Title>{title}</Title>
      <View style={styles.groups}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 32 },
  groups: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 40, gap: 40 },
});
