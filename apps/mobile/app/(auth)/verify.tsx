import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";

import { OnboardingScreen, PrimaryButton } from "../../components/ui";
import { formatDuration } from "../../lib/camera-roll";
import { useJournal } from "../../lib/journal";
import { bridge, type } from "../../lib/theme";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

// Auto-fills from the text message on a real phone. The demo doesn't check the code: any 6 digits move on.
export default function VerifyScreen() {
  const { profile } = useJournal();
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const { phone } = profile;
  const displayPhone = `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`;

  return (
    <OnboardingScreen
      title="enter the code"
      subtitle={`sent to ${displayPhone}.`}
      onBack={() => router.back()}
      footer={<PrimaryButton label="verify" disabled={code.length < CODE_LENGTH} onPress={() => router.push("/name")} />}
    >
      <View style={styles.code}>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          // The active box gets the ink ring, same as a focused field.
          <View key={index} style={[styles.digit, focused && index === Math.min(code.length, CODE_LENGTH - 1) && styles.digitActive]}>
            <Text style={type.headingStat}>{code[index] ?? ""}</Text>
          </View>
        ))}
        <TextInput
          accessibilityLabel="Verification code"
          autoFocus
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={CODE_LENGTH}
          caretHidden
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, ""))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.hiddenInput}
        />
      </View>

      {secondsLeft > 0 ? (
        <Text style={type.monoMeta}>resend in {formatDuration(secondsLeft)}</Text>
      ) : (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setSecondsLeft(RESEND_SECONDS)}>
          <Text style={[type.monoMeta, styles.resendActive]}>resend code</Text>
        </Pressable>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  code: {
    // The frame's 8pt spacer and the extra 16pt gap after it.
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  digit: {
    width: 52,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: bridge.bgSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  digitActive: {
    borderColor: bridge.borderStrong,
  },
  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
  resendActive: {
    color: bridge.labelPrimary,
  },
});
