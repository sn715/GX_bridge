import { ReactNode, useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useFonts } from "expo-font";
import { SpaceMono_400Regular, SpaceMono_700Bold } from "@expo-google-fonts/space-mono";
import { router, Stack, usePathname, useRootNavigationState } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { JournalProvider, useJournal } from "../lib/journal";
import { PHONE, useIsFramed } from "../lib/screen";
import { bridge } from "../lib/theme";

// Tab roots switch in place, the way a tab bar does.
const TAB_ROOTS = ["diary", "search", "discover", "notifications", "you/index"];
// Shown as a sheet over the screen that opened them.
const SHEETS = ["log/index", "diary-filter", "entry/[id]/visibility"];

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "NeueHaasDisplay-Light": require("../assets/fonts/NeueHaasDisplayLight.ttf"),
    "NeueHaasDisplay-Roman": require("../assets/fonts/NeueHaasDisplayRoman.ttf"),
    "NeueHaasDisplay-Medium": require("../assets/fonts/NeueHaasDisplayMedium.ttf"),
    "NeueHaasDisplay-Bold": require("../assets/fonts/NeueHaasDisplayBold.ttf"),
    "SpaceMono-Regular": SpaceMono_400Regular,
    "SpaceMono-Bold": SpaceMono_700Bold,
  });

  if (!fontsLoaded) return null;

  return (
    <JournalProvider>
      <StatusBar style="light" />
      <PhoneFrame>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bridge.bgBase } }}>
          {TAB_ROOTS.map((name) => (
            // Tab roots replace each other, so swiping back from one can't land on sign-up.
            <Stack.Screen key={name} name={name} options={{ animation: "none", gestureEnabled: false }} />
          ))}
          {SHEETS.map((name) => (
            <Stack.Screen key={name} name={name} options={{ presentation: "transparentModal", animation: "fade", contentStyle: { backgroundColor: "transparent" } }} />
          ))}
          <Stack.Screen name="log/saved" options={{ gestureEnabled: false }} />
          <Stack.Screen name="entry/[id]/media" options={{ animation: "fade" }} />
        </Stack>
        <RestartOnReload />
      </PhoneFrame>
    </JournalProvider>
  );
}

// The demo's data lives in memory, so reloading the web page mid-flow would leave an empty screen. Start over at welcome instead.
function RestartOnReload() {
  const { started } = useJournal();
  const pathname = usePathname();
  const navigationReady = !!useRootNavigationState()?.key;

  useEffect(() => {
    if (navigationReady && !started && pathname !== "/" && pathname !== "/welcome") router.replace("/welcome");
  }, [navigationReady, started, pathname]);

  return null;
}

// The web demo on a laptop: the app sits in a phone-sized frame in the middle of the page. Phones get it full screen.
function PhoneFrame({ children }: { children: ReactNode }) {
  const framed = useIsFramed();
  const { height } = useWindowDimensions();
  if (!framed) return <>{children}</>;

  return (
    <View style={styles.page}>
      <View style={[styles.phone, { height: Math.min(PHONE.height, height - 48) + FRAME_BORDER * 2 }]}>{children}</View>
    </View>
  );
}

// Added outside the phone width so screens still get the full 393pt.
const FRAME_BORDER = 1;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0b0b0c",
  },
  phone: {
    width: PHONE.width + FRAME_BORDER * 2,
    borderRadius: 44,
    borderWidth: FRAME_BORDER,
    borderColor: "#2a2a2a",
    overflow: "hidden",
    backgroundColor: bridge.bgBase,
  },
});
