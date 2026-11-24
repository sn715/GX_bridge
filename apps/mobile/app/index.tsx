import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";

import { bridge } from "../lib/theme";

const HOLD_MS = 900;

// 00 Launch: the logo on its own for a moment, then the welcome screen. There are no saved accounts in the demo, so
// every launch goes to welcome.
export default function Launch() {
  useEffect(() => {
    const timer = setTimeout(() => router.replace("/welcome"), HOLD_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <Image source={require("../assets/images/onboarding/logo-launch.svg")} accessibilityLabel="bridge" style={styles.logo} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: bridge.bgBase,
    alignItems: "center",
    justifyContent: "center",
    // The frame leaves room for the home indicator, so the logo sits just above true center.
    paddingBottom: 34,
  },
  logo: {
    width: 152.903,
    height: 92.999,
  },
});
