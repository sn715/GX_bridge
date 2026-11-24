import { StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { Group, Row, SheetScreen } from "../../../components/bridge";
import { TertiaryButton } from "../../../components/ui";
import { Visibility } from "../../../lib/data";
import { useJournal } from "../../../lib/journal";
import { useEntryTarget } from "../../../lib/useEntryTarget";
import { type } from "../../../lib/theme";

const OPTIONS: { value: Visibility; label: string; sub: string }[] = [
  { value: "private", label: "private", sub: "only you" },
  { value: "friends", label: "friends", sub: "people you follow back" },
  { value: "public", label: "public", sub: "anyone, and it shows on your profile" },
];

// entry 09 · visibility: "who sees this?"
export default function VisibilitySheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const target = useEntryTarget(id);
  const { offline } = useJournal();

  return (
    <SheetScreen>
      <View style={styles.body}>
        <Text style={type.displayTitle}>who sees this?</Text>
        <Group>
          {OPTIONS.map((option, index) => (
            <Row
              key={option.value}
              label={option.label}
              labelStyle="default"
              sublabel={option.sub}
              checked={target.visibility === option.value}
              chevron={false}
              last={index === OPTIONS.length - 1}
              onPress={() => {
                target.update({ visibility: option.value });
                router.back();
              }}
            />
          ))}
        </Group>
        {/* 10.1 offline rules: visibility changes on shared entries wait for a connection, then send. */}
        {offline && !target.isDraft ? <Text style={type.monoMeta}>offline · this change sends when you're back online</Text> : null}
        <TertiaryButton label="cancel" fill onPress={() => router.back()} />
      </View>
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
});
