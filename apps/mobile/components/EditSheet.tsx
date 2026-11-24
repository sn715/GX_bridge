import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { noWebOutline, Sheet } from "./bridge";
import { DateWheel } from "./DateWheel";
import { PrimaryButton } from "./ui";
import { bridge, type } from "../lib/theme";

// One field at a time, in a sheet: used by "add the show", the sentence entry and edit entry.
export function TextEditSheet({
  visible,
  label,
  value,
  suggestions = [],
  multiline,
  onSave,
  onClose,
}: {
  visible: boolean;
  label: string;
  value: string;
  suggestions?: string[];
  multiline?: boolean;
  onSave: (value: string) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => {
    if (visible) setText(value);
  }, [visible, value]);
  const matches = text.trim() ? suggestions.filter((item) => item.toLowerCase().includes(text.trim().toLowerCase()) && item !== text).slice(0, 4) : [];
  const save = (next = text) => {
    onSave(next.trim());
    onClose();
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={type.monoSection}>{label}</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          multiline={multiline}
          autoCapitalize="none"
          accessibilityLabel={label}
          selectionColor={bridge.accent}
          placeholderTextColor={bridge.labelTertiary}
          onSubmitEditing={() => save()}
          style={[type.bodyRow, styles.input, multiline && styles.multiline, noWebOutline]}
        />
        {matches.map((match) => (
          <Pressable key={match} accessibilityRole="button" onPress={() => save(match)} style={styles.suggestion}>
            <Text style={type.bodyDefault}>{match}</Text>
          </Pressable>
        ))}
        <PrimaryButton label="keep it" fill onPress={() => save()} />
      </View>
    </Sheet>
  );
}

export function DateEditSheet({ visible, value, onSave, onClose }: { visible: boolean; value: Date | null; onSave: (date: Date) => void; onClose: () => void }) {
  const [date, setDate] = useState(value ?? new Date());
  useEffect(() => {
    if (visible) setDate(value ?? new Date());
  }, [visible, value]);
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={type.monoSection}>date</Text>
        <DateWheel value={date} onChange={setDate} />
        <PrimaryButton
          label="keep it"
          fill
          onPress={() => {
            onSave(date);
            onClose();
          }}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingBottom: 8 },
  input: { minHeight: 52, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: bridge.borderStrong, backgroundColor: bridge.bgBase },
  multiline: { minHeight: 120, paddingTop: 14, textAlignVertical: "top" },
  suggestion: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: bridge.separator },
});
