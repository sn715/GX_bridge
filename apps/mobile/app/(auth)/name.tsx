import { useState } from "react";
import { StyleSheet } from "react-native";
import { router } from "expo-router";

import { Field, FieldNote, OnboardingScreen, PrimaryButton } from "../../components/ui";
import { isValidUsername, useAuth } from "../../lib/auth";
import { useJournal } from "../../lib/journal";

// Matches the database's display_name_length rule.
const MAX_NAME = 50;

export default function NameScreen() {
  const { profile, updateProfile } = useJournal();
  const { saveProfile, signOut } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onContinue = async () => {
    const name = profile.name.trim();
    setSaving(true);
    setError(null);
    const failure = await saveProfile({ display_name: name });
    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    // Suggest a handle from the name the first time through.
    const suggestion = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);
    updateProfile({ name, handle: profile.handle || (isValidUsername(suggestion) ? suggestion : "") });
    router.push("/handle");
  };

  return (
    <OnboardingScreen
      title="what should we call you?"
      subtitle="this is how friends see you."
      // The account exists once the code is verified, so going back from here signs out.
      onBack={signOut}
      footer={
        <PrimaryButton
          label={saving ? "saving…" : "continue"}
          disabled={profile.name.trim().length === 0 || saving}
          onPress={onContinue}
        />
      }
    >
      <Field
        label="name"
        placeholder="your name"
        autoCapitalize="words"
        autoCorrect={false}
        textContentType="name"
        autoFocus
        maxLength={MAX_NAME}
        value={profile.name}
        onChangeText={(name) => updateProfile({ name })}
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
});
