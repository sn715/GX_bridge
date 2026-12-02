import { ReactNode, useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useFonts } from "expo-font";
import { router, Stack, usePathname, useRootNavigationState } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import { HOME_INDICATOR_HEIGHT, HomeIndicatorMock, STATUS_BAR_HEIGHT, StatusBarMock } from "../components/DeviceChrome";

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
    // Bundled from assets rather than @expo-google-fonts: the web export puts package fonts under node_modules/,
    // which Vercel leaves out of deployments, and the app waits on fonts before it draws anything.
    "SpaceMono-Regular": require("../assets/fonts/SpaceMonoRegular.ttf"),
    "SpaceMono-Bold": require("../assets/fonts/SpaceMonoBold.ttf"),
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
      <View style={[styles.phone, { height: Math.min(PHONE.height, height - 48) + FRAME_BORDER * 2 }]}>
        {/* The frame stands in for an iPhone, so screens lay out around a status bar and home indicator like on one. */}
        <SafeAreaInsetsContext.Provider value={FRAME_INSETS}>{children}</SafeAreaInsetsContext.Provider>
        <StatusBarMock />
        <HomeIndicatorMock />
      </View>
    </View>
  );
}

// Added outside the phone width so screens still get the full 393pt.
const FRAME_BORDER = 1;
const FRAME_INSETS = { top: STATUS_BAR_HEIGHT, bottom: HOME_INDICATOR_HEIGHT, left: 0, right: 0 };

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
