import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import { router } from "expo-router";

import { Field, FieldNote, OnboardingScreen, PrimaryButton } from "../../components/ui";
import { isValidUsername, useAuth } from "../../lib/auth";
import { useJournal } from "../../lib/journal";

const MIN_LENGTH = 3;
const MAX_LENGTH = 20;
// Wait for a pause in typing before asking the server, so each keystroke isn't a request.
const CHECK_DELAY_MS = 350;

type Availability = "checking" | "available" | "taken" | "unknown";

function formatProblem(handle: string): string | null {
  if (handle.length < MIN_LENGTH) return `at least ${MIN_LENGTH} characters`;
  if (handle.startsWith(".") || handle.endsWith(".")) return "can't start or end with a period";
  if (handle.includes("..")) return "can't have two periods in a row";
  if (!isValidUsername(handle)) return "letters, numbers, _ and . only";
  return null;
}

export default function HandleScreen() {
  const { profile, updateProfile } = useJournal();
  const { isUsernameAvailable, saveProfile } = useAuth();
  const [availability, setAvailability] = useState<Availability>("checking");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = profile.handle;
  const problem = formatProblem(handle);

  useEffect(() => {
    if (problem) return;
    let current = true;
    setAvailability("checking");
    const timer = setTimeout(async () => {
      const available = await isUsernameAvailable(handle);
      if (!current) return;
      setAvailability(available === null ? "unknown" : available ? "available" : "taken");
    }, CHECK_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [handle, problem, isUsernameAvailable]);

  const onContinue = async () => {
    setSaving(true);
    setError(null);
    // The database has the final say: someone may have taken the handle since the check.
    const failure = await saveProfile({ username: handle });
    setSaving(false);
    if (failure) {
      setError(failure);
      if (failure.includes("taken")) setAvailability("taken");
      return;
    }
    router.push("/photo");
  };

  const note = problem
    ? { text: problem, error: false }
    : error
      ? { text: error, error: true }
      : {
          checking: { text: "checking…", error: false },
          available: { text: "available", error: false },
          taken: { text: "that handle is taken", error: true },
          // Couldn't reach the server; saving will still catch a duplicate.
          unknown: { text: null, error: false },
        }[availability];

  return (
    <OnboardingScreen
      title="pick a handle"
      subtitle="friends search for you by this. you can change it later."
      onBack={() => router.back()}
      footer={
        <PrimaryButton
          label={saving ? "saving…" : "continue"}
          disabled={!!problem || availability === "taken" || availability === "checking" || saving}
          onPress={onContinue}
        />
      }
    >
      <Field
        label="username"
        placeholder="@yourname"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
        maxLength={MAX_LENGTH + 1}
        value={handle ? `@${handle}` : ""}
        onChangeText={(text) => {
          setError(null);
          updateProfile({ handle: text.toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, MAX_LENGTH) });
        }}
        style={styles.field}
      />
      <FieldNote text={note.text} error={note.error} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 8,
  },
});
