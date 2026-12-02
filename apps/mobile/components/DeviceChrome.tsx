import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { bridge } from "../lib/theme";

// The web demo's phone frame has no real status bar or home indicator, so it draws the ones from the Figma frames
// (comp/status-bar and comp/home-indicator). Screens get matching safe-area insets, so content clears them.
export const STATUS_BAR_HEIGHT = 62;
export const HOME_INDICATOR_HEIGHT = 34;

const ink = bridge.labelPrimary;

export function StatusBarMock() {
  return (
    <View pointerEvents="none" style={styles.statusBar}>
      <View style={styles.island} />
      <Text style={styles.time}>9:41</Text>
      {/* Positions are from the 402pt frame, measured from where the signal bars start. */}
      <View style={styles.right}>
        {[4, 6.5, 9, 11.5].map((height, index) => (
          <View key={height} style={[styles.signal, { left: index * 4.5, top: 38 - height, height }]} />
        ))}
        <Image source={require("../assets/images/ui/wifi-arc-outer.svg")} style={styles.wifiOuter} />
        <Image source={require("../assets/images/ui/wifi-arc-inner.svg")} style={styles.wifiInner} />
        <Image source={require("../assets/images/ui/wifi-dot.svg")} style={styles.wifiDot} />
        <View style={styles.batteryBody} />
        <View style={styles.batteryFill} />
        <View style={styles.batteryNub} />
      </View>
    </View>
  );
}

export function HomeIndicatorMock() {
  return (
    <View pointerEvents="none" style={styles.homeIndicator}>
      <View style={styles.homeBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  statusBar: { position: "absolute", top: 0, left: 0, right: 0, height: STATUS_BAR_HEIGHT, zIndex: 1000 },
  island: { position: "absolute", top: 12, alignSelf: "center", width: 125, height: 37, borderRadius: 18.5, backgroundColor: "#000" },
  time: { position: "absolute", left: 31, top: 20, fontSize: 17, lineHeight: 22, fontWeight: "600", color: ink },
  right: { position: "absolute", top: 0, right: 0, width: 105, height: STATUS_BAR_HEIGHT },
  signal: { position: "absolute", width: 3, borderRadius: 1, backgroundColor: ink },
  wifiOuter: { position: "absolute", left: 26.75, top: 28.37, width: 18.5, height: 6.11 },
  wifiInner: { position: "absolute", left: 29.95, top: 31.72, width: 12.1, height: 4.43 },
  wifiDot: { position: "absolute", left: 34.2, top: 34.4, width: 3.6, height: 3.6 },
  batteryBody: { position: "absolute", left: 56, top: 25.5, width: 25, height: 13, borderRadius: 4, borderWidth: 1, borderColor: ink },
  batteryFill: { position: "absolute", left: 58, top: 27.5, width: 19, height: 9, borderRadius: 2.5, backgroundColor: ink },
  batteryNub: { position: "absolute", left: 82.5, top: 29.5, width: 1.5, height: 5, borderRadius: 1, backgroundColor: ink },
  homeIndicator: { position: "absolute", bottom: 0, left: 0, right: 0, height: HOME_INDICATOR_HEIGHT, alignItems: "center", justifyContent: "flex-end", paddingBottom: 8, zIndex: 1000 },
  homeBar: { width: 140, height: 5, borderRadius: 3, backgroundColor: ink },
});
