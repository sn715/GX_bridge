import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { router } from "expo-router";

import { Field, FieldNote, OnboardingScreen, PrimaryButton } from "../../components/ui";
import { useAuth } from "../../lib/auth";
import { useJournal } from "../../lib/journal";
import { colors, fonts } from "../../lib/theme";

const toDigits = (text: string) => text.replace(/^\+?1\s*/, "").replace(/\D/g, "").slice(0, 10);

const formatPhone = (digits: string) => {
  if (digits.length === 0) return "";
  if (digits.length <= 3) return `+1 (${digits}`;
  if (digits.length <= 6) return `+1 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

export default function PhoneScreen() {
  const { profile, updateProfile } = useJournal();
  const { sendCode } = useAuth();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSend = async () => {
    setSending(true);
    setError(null);
    const failure = await sendCode(profile.phone);
    setSending(false);
    if (failure) setError(failure);
    else router.push("/verify");
  };

  return (
    <OnboardingScreen
      title="what's your number?"
      subtitle="we'll text you a code to sign in."
      onBack={() => router.back()}
      footer={
        <>
          <Text style={styles.terms}>
            by continuing you agree to the <Text style={styles.termsLink}>terms and privacy policy</Text>.
          </Text>
          <PrimaryButton
            label={sending ? "sending…" : "send code"}
            disabled={profile.phone.length < 10 || sending}
            onPress={onSend}
          />
        </>
      }
    >
      <Field
        label="phone"
        placeholder="+1 (310) 555-0192"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoFocus
        value={formatPhone(profile.phone)}
        onChangeText={(text) => {
          setError(null);
          updateProfile({ phone: toDigits(text) });
        }}
        style={styles.field}
      />
      <FieldNote text={error} error />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 8,
  },
  terms: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
  },
  termsLink: {
    textDecorationLine: "underline",
  },
});
