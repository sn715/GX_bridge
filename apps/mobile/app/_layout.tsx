import { ReactNode, useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useFonts } from "expo-font";
import { router, Stack, usePathname, useRootNavigationState } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth } from "../lib/auth";
import { JournalProvider } from "../lib/journal";
import { PHONE, useIsFramed } from "../lib/screen";
import { colors } from "../lib/theme";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "AlteHaasGrotesk-Regular": require("../assets/fonts/AlteHaasGroteskRegular.ttf"),
    "AlteHaasGrotesk-Bold": require("../assets/fonts/AlteHaasGroteskBold.ttf"),
  });

  if (!fontsLoaded) return null;

  return (
    <JournalProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <PhoneFrame>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            {/* The diary is home once onboarding is done, so swiping back can't return to sign-up. */}
            <Stack.Screen name="(tabs)/diary/index" options={{ gestureEnabled: false }} />
            {/* Swiping back from a saved entry would land on the finished form, so its back arrow goes to the diary instead. */}
            <Stack.Screen name="entry/[id]" options={{ gestureEnabled: false }} />
            {/* Signed in by now; going back means signing out, which the name screen's back arrow does. */}
            <Stack.Screen name="(auth)/name" options={{ gestureEnabled: false }} />
          </Stack>
          <AuthGate />
        </PhoneFrame>
      </AuthProvider>
    </JournalProvider>
  );
}

const SIGN_IN_SCREENS = ["/", "/welcome", "/phone", "/verify"];
// Signed in but no handle yet: onboarding isn't finished, so only these screens are allowed.
const NEEDS_HANDLE_SCREENS = ["/name", "/handle"];

// Sends people to the right place for their sign-in state, on launch and whenever it changes:
// signed out → welcome; signed in without a handle → name; signed in and set up → diary.
// The rest of onboarding (photo, artists, friends, done) is reachable once the handle is saved.
function AuthGate() {
  const { ready, session, account } = useAuth();
  const pathname = usePathname();
  const navigationReady = !!useRootNavigationState()?.key;

  useEffect(() => {
    if (!navigationReady || !ready) return;
    const onSignIn = SIGN_IN_SCREENS.includes(pathname);

    if (!session) {
      if (!onSignIn) router.replace("/welcome");
    } else if (!account?.username) {
      if (!NEEDS_HANDLE_SCREENS.includes(pathname)) router.replace("/name");
    } else if (onSignIn) {
      if (router.canDismiss()) router.dismissAll();
      router.replace("/diary");
    }
  }, [navigationReady, ready, session, account?.username, pathname]);

  // Cover the screen until the saved session has loaded, so a signed-in person never sees welcome flash by.
  if (!ready) return <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />;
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
    backgroundColor: colors.background,
  },
});
