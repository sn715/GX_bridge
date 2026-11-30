import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";

import { FieldNote, OnboardingScreen, PlusIcon, PrimaryButton, TertiaryButton } from "../../components/ui";
import { useAuth } from "../../lib/auth";
import { useJournal } from "../../lib/journal";
import { colors } from "../../lib/theme";

export default function PhotoScreen() {
  const { profile, updateProfile } = useJournal();
  const { uploadAvatar } = useAuth();
  // A photo picked on this screen that hasn't been uploaded yet.
  const [picked, setPicked] = useState<{ uri: string; mimeType?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled) return;
    const { uri, mimeType } = result.assets[0];
    setError(null);
    setPicked({ uri, mimeType });
    updateProfile({ photoUri: uri });
  };

  const next = () => router.push("/artists");

  const onContinue = async () => {
    if (!picked) return next();
    setSaving(true);
    setError(null);
    const failure = await uploadAvatar(picked.uri, picked.mimeType);
    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    setPicked(null);
    next();
  };

  return (
    <OnboardingScreen
      title="add a photo"
      subtitle="so friends know whose diary they are looking at."
      onBack={() => router.back()}
      footer={
        profile.photoUri ? (
          <>
            <PrimaryButton label={saving ? "uploading…" : "continue"} disabled={saving} onPress={onContinue} />
            <TertiaryButton label="choose a different photo" onPress={choosePhoto} />
          </>
        ) : (
          <>
            <PrimaryButton label="choose photo" onPress={choosePhoto} />
            <TertiaryButton label="skip for now" onPress={next} />
          </>
        )
      }
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Choose photo" onPress={choosePhoto} style={styles.circle}>
        {profile.photoUri ? (
          <Image source={{ uri: profile.photoUri }} contentFit="cover" style={StyleSheet.absoluteFill} />
        ) : (
          <PlusIcon />
        )}
      </Pressable>
      <FieldNote text={error} error />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 160,
    height: 160,
    marginTop: 32,
    alignSelf: "center",
    borderRadius: 80,
    overflow: "hidden",
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
});
