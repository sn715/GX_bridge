import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";

import { Avatar, goBack, noWebOutline, Screen, TextAction, Title, TopBar } from "../../components/bridge";
import { PEOPLE } from "../../lib/data";
import { useJournal } from "../../lib/journal";
import { bridge, BRIDGE_MARGIN, type } from "../../lib/theme";

const BIO_LIMIT = 80;
const MIN_HANDLE = 3;

// 7.6 edit profile, with 10.3a (field error: red ring and message in the helper slot) and 10.3b (did not save).
// Save reads "keep it". Everything typed stays in the fields when saving fails.
export default function EditProfileScreen() {
  const { profile, updateProfile, offline } = useJournal();
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [photoUri, setPhotoUri] = useState(profile.photoUri);
  const [failed, setFailed] = useState(false);

  const taken = handle !== profile.handle && PEOPLE.some((person) => person.handle === handle);
  const tooShort = handle.length < MIN_HANDLE;
  const handleError = taken ? "that handle is taken. please try another." : tooShort ? `at least ${MIN_HANDLE} characters.` : null;
  const valid = !handleError && name.trim().length > 0;

  const save = () => {
    // Saving a profile needs the network, so offline is where the demo shows "unable to save".
    if (offline) return setFailed(true);
    updateProfile({ name: name.trim(), handle, bio: bio.trim(), photoUri });
    router.back();
  };

  const choosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  return (
    // Presented as a sheet, so no tab bar.
    <Screen header={<TopBar left={<TextAction label="cancel" muted onPress={goBack} />} right={<TextAction label="keep it" disabled={!valid} onPress={save} />} />} contentStyle={styles.body}>
      <Title>edit profile</Title>
      <View style={styles.content}>
        {failed ? (
          <View style={styles.error}>
            <Text style={[type.bodyDefault, styles.destructive, styles.flex]}>unable to save. please try again.</Text>
            <TextAction label="retry" onPress={save} />
          </View>
        ) : null}

        <Pressable accessibilityRole="button" accessibilityLabel="Change photo" onPress={choosePhoto} style={styles.avatarPicker}>
          <Avatar name={name || "you"} size={96} photoUri={photoUri} />
          <Text style={type.bodyDefault}>change photo</Text>
        </Pressable>

        <ProfileField label="display name" value={name} onChangeText={setName} />
        <ProfileField
          label="username"
          value={`@${handle}`}
          onChangeText={(text) => setHandle(text.toLowerCase().replace(/[^a-z0-9_.]/g, ""))}
          helper={handleError ?? "available"}
          error={!!handleError}
        />
        <ProfileField label="bio" value={bio} onChangeText={(text) => setBio(text.slice(0, BIO_LIMIT))} multiline helper={`${bio.length} / ${BIO_LIMIT}`} />
      </View>
    </Screen>
  );
}

function ProfileField({ label, value, onChangeText, helper, error, multiline }: { label: string; value: string; onChangeText: (text: string) => void; helper?: string; error?: boolean; multiline?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={type.monoSection}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        autoCapitalize="none"
        accessibilityLabel={label}
        selectionColor={bridge.accent}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[type.bodyRow, styles.box, multiline && styles.multiline, focused && styles.focused, error && styles.errorRing, noWebOutline]}
      />
      {helper ? <Text style={[type.monoMeta, error && styles.destructive]}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  destructive: { color: bridge.destructive },
  body: { paddingBottom: 40 },
  content: { paddingHorizontal: BRIDGE_MARGIN, paddingTop: 24, gap: 24 },
  error: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarPicker: { alignItems: "center", gap: 8 },
  field: { gap: 8 },
  box: { height: 52, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: "transparent", backgroundColor: bridge.bgSurface },
  multiline: { height: 96, paddingTop: 14, textAlignVertical: "top" },
  focused: { borderColor: bridge.borderStrong },
  errorRing: { borderColor: bridge.destructive },
});
