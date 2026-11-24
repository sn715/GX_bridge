import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OnboardingFooter, PrimaryButton, TertiaryButton } from "../../components/ui";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// Positions are the unrotated card's top-left, taken from the centers of the rotated cards in the frame. Last one sits on top.
const CARDS = [
  { artist: "Playboi Carti", source: require("../../assets/images/thumb-carti.png"), left: 25, top: 52, rotate: "8deg" },
  { artist: "Kali Uchis", source: require("../../assets/images/thumb-kali.png"), left: 180, top: 12, rotate: "-6deg" },
  { artist: "Ryan Beatty", source: require("../../assets/images/thumb-ryan.png"), left: 92, top: 4, rotate: "2deg" },
];

// Hands off to logging the first show, or to the diary.
export default function DoneScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useJournal();
  const firstName = profile.name.trim().split(/\s+/)[0]?.toLowerCase();

  const goToDiary = () => {
    if (router.canDismiss()) router.dismissAll();
    router.replace("/diary");
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.body}>
        <Image source={require("../../assets/images/onboarding/logo-small.svg")} accessibilityLabel="bridge" style={styles.logo} />
        <Text style={type.bigTitle}>{firstName ? `you're in, ${firstName}.` : "you're in."}</Text>
        <Text style={styles.subtitle}>
          start with the last show you went to. pick the photos and video from that night and we will help fill in the rest.
        </Text>
        <View style={styles.stack}>
          {CARDS.map(({ artist, source, left, top, rotate }) => (
            <View key={artist} style={[styles.card, { left, top, transform: [{ rotate }] }]}>
              <Image source={source} contentFit="cover" style={styles.cardPhoto} />
              <Text style={type.monoMeta}>{artist}</Text>
            </View>
          ))}
        </View>
      </View>

      <OnboardingFooter>
        <PrimaryButton
          label="add your first show"
          onPress={() => {
            goToDiary();
            router.push("/log");
          }}
        />
        <TertiaryButton label="look around first" onPress={goToDiary} />
      </OnboardingFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: bridge.bgBase,
    overflow: "hidden",
  },
  body: {
    flex: 1,
    paddingTop: 64,
    paddingBottom: 20,
    paddingHorizontal: BRIDGE_MARGIN,
    gap: 24,
  },
  logo: {
    width: 78.9216,
    height: 48.002,
  },
  subtitle: {
    ...type.bodyRow,
    color: bridge.labelSecondary,
  },
  stack: {
    height: 250,
  },
  card: {
    position: "absolute",
    paddingTop: 8,
    paddingHorizontal: 8,
    paddingBottom: 12,
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: bridge.separator,
    backgroundColor: bridge.bgSurface,
  },
  cardPhoto: {
    width: 150,
    height: 150,
  },
});
