import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

import { PrimaryButton, TertiaryButton } from "../../components/ui";
import { useJournal } from "../../lib/journal";
import { useScreenWidth } from "../../lib/screen";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

// Camera-roll photos up top, so the photography is the first thing people see.
const COLLAGE = [
  require("../../assets/images/thumb-ryan.png"),
  require("../../assets/images/thumb-kali.png"),
  require("../../assets/images/thumb-carti.png"),
  require("../../assets/images/thumb-sabrina.png"),
  require("../../assets/images/thumb-djo.png"),
  require("../../assets/images/thumb-lorde.png"),
  require("../../assets/images/thumb-tate.png"),
  require("../../assets/images/collage-stage.png"),
  require("../../assets/images/thumb-ryan.png"),
];
const GAP = 3;
const TILE_HEIGHT = 132;
const COLLAGE_HEIGHT = 400;
const LOGO = { width: 152.903, height: 92.999 };

export default function WelcomeScreen() {
  const width = useScreenWidth();
  const { startNewAccount, loadSampleAccount } = useJournal();
  const tileWidth = (width - GAP * 2) / 3;

  return (
    <View style={styles.screen}>
      <View style={styles.collage}>
        <View style={styles.tiles}>
          {COLLAGE.map((source, index) => (
            <Image key={index} source={source} contentFit="cover" style={{ width: tileWidth, height: TILE_HEIGHT }} />
          ))}
        </View>
        <View style={styles.dim} />
        <LinearGradient colors={["rgba(18,18,20,0)", bridge.bgBase]} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
        <Image
          source={require("../../assets/images/onboarding/logo-large.svg")}
          accessibilityLabel="bridge"
          style={[styles.logo, { left: (width - LOGO.width) / 2 }]}
        />
      </View>

      <View style={styles.body}>
        <Text style={[type.bigTitle, styles.headline]}>a journal for live music.</Text>
        <Text style={styles.subtitle}>
          log the shows you go to, keep the photos and videos, and remember how the night actually felt.
        </Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label="get started"
          onPress={() => {
            startNewAccount();
            router.push("/phone");
          }}
        />
        <TertiaryButton
          label="i already have an account"
          onPress={() => {
            loadSampleAccount();
            router.replace("/diary");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: bridge.bgBase,
    overflow: "hidden",
  },
  collage: {
    height: COLLAGE_HEIGHT,
    overflow: "hidden",
  },
  tiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(18,18,20,0.64)",
  },
  logo: {
    position: "absolute",
    top: 155,
    width: LOGO.width,
    height: LOGO.height,
  },
  body: {
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: BRIDGE_MARGIN,
    gap: 31,
  },
  headline: {
    width: 271,
  },
  subtitle: {
    ...type.bodyRow,
    color: bridge.labelSecondary,
  },
  footer: {
    paddingTop: 16,
    paddingHorizontal: BRIDGE_MARGIN,
    alignItems: "center",
    gap: 8,
  },
});
