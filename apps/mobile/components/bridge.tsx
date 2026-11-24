import { ReactNode, useState } from "react";
import { LayoutChangeEvent, Modal, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Href, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RollPhoto } from "./RollPhoto";
import { getInitials } from "./initials";
import { PhotoSource, personById, Show } from "../lib/data";
import { formatWeekday } from "../lib/format";
import { useJournal } from "../lib/journal";
import { bridge, BRIDGE_MARGIN, bridgeFonts, type } from "../lib/theme";

// Shared pieces for every screen after onboarding, built from "0 · design system" and the section frames.

const ICONS = {
  back: require("../assets/images/ui/chevron-left.svg"),
  chevronRight: require("../assets/images/ui/chevron-right.svg"),
  chevronRightSmall: require("../assets/images/ui/chevron-right-small.svg"),
  chevronRight16: require("../assets/images/ui/chevron-right-16.svg"),
  chevronRight20: require("../assets/images/ui/chevron-right-20.svg"),
  check: require("../assets/images/ui/check.svg"),
  plus: require("../assets/images/ui/plus.svg"),
  plus22: require("../assets/images/ui/plus-22.svg"),
  search: require("../assets/images/ui/discover.svg"),
  clear: require("../assets/images/ui/clear.svg"),
  settings: require("../assets/images/ui/settings.svg"),
  filter: require("../assets/images/ui/filter.svg"),
  location: require("../assets/images/ui/location.svg"),
  date: require("../assets/images/ui/date.svg"),
  liveDot: require("../assets/images/ui/live-dot.svg"),
  toggleOn: require("../assets/images/ui/toggle-on.svg"),
  toggleOff: require("../assets/images/ui/toggle-off.svg"),
  toggleDisabled: require("../assets/images/ui/toggle-disabled.svg"),
};
export { ICONS };

// ——— navigation ———

export type Tab = "social" | "search" | "add" | "notifications" | "profile";

const TAB_ROUTES: Record<Exclude<Tab, "add">, Href> = {
  social: "/discover",
  search: "/search",
  notifications: "/notifications",
  profile: "/you",
};

// Switching tabs starts that tab fresh, the way a tab bar tap does.
export function goToTab(tab: Exclude<Tab, "add">) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(TAB_ROUTES[tab]);
}

export const openLogShow = () => router.push("/log");

export function goToDiary() {
  if (router.canDismiss()) router.dismissAll();
  router.replace("/diary");
}

// The dotted underline under tappable words in the sentence entry. React Native can't dash a single border reliably,
// so it's drawn as short segments across the measured width.
export function DashedUnderline({ color = bridge.labelTertiary }: { color?: string }) {
  const [width, setWidth] = useState(0);
  const count = Math.floor(width / 5);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.dashes}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.dash, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const TAB_ICONS = {
  social: [require("../assets/images/ui/tab-social.svg"), require("../assets/images/ui/tab-social-active.svg")],
  search: [require("../assets/images/ui/tab-search.svg"), require("../assets/images/ui/tab-search-active.svg")],
  notifications: [require("../assets/images/ui/tab-notifications.svg"), require("../assets/images/ui/tab-notifications-active.svg")],
  profile: [require("../assets/images/ui/tab-profile.svg"), require("../assets/images/ui/tab-profile-active.svg")],
};

const TAB_LABELS: Record<Tab, string> = { social: "Discover", search: "Search", add: "Log a show", notifications: "Notifications", profile: "You" };

// Icon only, never hides on scroll. "add" opens the log-a-show sheet instead of a tab of its own.
export function TabBar({ active }: { active: Tab | null }) {
  const insets = useSafeAreaInsets();
  const tabs: Tab[] = ["social", "search", "add", "notifications", "profile"];
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 34) + 11 }]}>
      {tabs.map((tab) => {
        const on = tab === active;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityLabel={TAB_LABELS[tab]}
            accessibilityState={{ selected: on }}
            onPress={() => (tab === "add" ? openLogShow() : !on || router.canGoBack() ? goToTab(tab) : undefined)}
            style={styles.tab}
          >
            {tab === "add" ? (
              <View style={styles.tabPlus}>
                <View style={[styles.tabPlusH, on && styles.tabPlusOn]} />
                <View style={[styles.tabPlusV, on && styles.tabPlusOn]} />
              </View>
            ) : (
              <Image source={TAB_ICONS[tab][on ? 1 : 0]} style={styles.icon24} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

// ——— screen scaffolding ———

type ScreenProps = {
  children: ReactNode;
  tab?: Tab | null; // shows the tab bar with this tab lit; null shows it with nothing lit; leave out for no tab bar
  scroll?: boolean;
  header?: ReactNode; // pinned above the scrolling body
  footer?: ReactNode; // pinned above the tab bar
  contentStyle?: StyleProp<ViewStyle>;
  safeTop?: boolean;
};

export function Screen({ children, tab, scroll = true, header, footer, contentStyle, safeTop = true }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={contentStyle}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, contentStyle]}>{children}</View>
  );
  return (
    <View style={[styles.screen, safeTop && { paddingTop: insets.top }]}>
      {header}
      {body}
      {footer}
      {tab !== undefined ? <TabBar active={tab} /> : !footer ? <View style={{ height: insets.bottom }} /> : null}
    </View>
  );
}

// The 60pt top bar: back chevron on the left, an optional action on the right.
export function TopBar({ onBack, left, right, back = "chevron" }: { onBack?: () => void; left?: ReactNode; right?: ReactNode; back?: "chevron" | "none" }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.topSide}>
        {left ??
          (back === "chevron" ? (
            <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" onPress={onBack ?? goBack} style={styles.iconButton}>
              <Image source={ICONS.back} style={styles.icon24} />
            </Pressable>
          ) : null)}
      </View>
      <View style={[styles.topSide, styles.topRight]}>{right}</View>
    </View>
  );
}

export const goBack = () => (router.canGoBack() ? router.back() : goToTab("profile"));

export function TextAction({ label, onPress, disabled, muted }: { label: string; onPress: () => void; disabled?: boolean; muted?: boolean }) {
  return (
    <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}>
      <Text style={[type.bodyDefault, muted && styles.secondary, disabled && styles.disabled]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, size = 24 }: { icon: number; label: string; onPress: () => void; size?: number }) {
  return (
    <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Image source={icon} style={{ width: size, height: size }} />
    </Pressable>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.title, style]}>
      <Text style={type.displayTitle}>{children}</Text>
    </View>
  );
}

// "you", "this phone", "artists · 2" … with an optional quiet action on the right.
export function SectionLabel({ label, action, onAction, style }: { label: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.sectionLabel, style]}>
      <Text style={type.monoSection}>{label}</Text>
      {action ? (
        <Pressable hitSlop={10} accessibilityRole="button" onPress={onAction}>
          <Text style={[type.monoLabel, styles.tertiary]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Profile section heads: mono label, then "see all →" in body text.
export function SectionHead({ label, onSeeAll, action = "see all →" }: { label: string; onSeeAll?: () => void; action?: string }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={type.monoSection}>{label}</Text>
      {onSeeAll ? (
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={`${label}, ${action}`} onPress={onSeeAll}>
          <Text style={[type.bodyDefault, styles.secondary]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ——— photos ———

// Renders a bundled image or a crop of the sample camera roll, filling its box.
export function Photo({ source, style, radius = 0, children }: { source: PhotoSource | null; style?: StyleProp<ViewStyle>; radius?: number; children?: ReactNode }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = (event: LayoutChangeEvent) => setSize(event.nativeEvent.layout);
  return (
    <View onLayout={onLayout} style={[styles.photo, { borderRadius: radius }, style]}>
      {source && "image" in source ? <Image source={source.image} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
      {source && "uri" in source ? <Image source={{ uri: source.uri }} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
      {source && "roll" in source && size ? <RollPhoto photo={source.roll} width={size.width} height={size.height} /> : null}
      {children}
    </View>
  );
}

// ——— rows ———

// 120pt row: title and mono meta on the left, an 88pt photo on the right.
export function DiaryRow({ title, meta, photo, onPress, showPhoto = true }: { title: string; meta?: string; photo?: PhotoSource | null; onPress?: () => void; showPhoto?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={meta ? `${title}, ${meta}` : title} onPress={onPress} style={styles.diaryRow}>
      <View style={styles.diaryText}>
        <Text style={type.bodyRow} numberOfLines={1}>
          {title}
        </Text>
        {meta ? (
          <Text style={type.monoMeta} numberOfLines={2}>
            {meta}
          </Text>
        ) : null}
      </View>
      {showPhoto ? <Photo source={photo ?? null} radius={6} style={styles.diaryPhoto} /> : null}
    </Pressable>
  );
}

// Upcoming show: artist, venue and day, friends going, distance and a save toggle.
export function ShowRow({ show, onPress, meta, title }: { show: Show; onPress?: () => void; meta?: string; title?: string }) {
  const { savedShows, toggleSavedShow } = useJournal();
  const saved = savedShows.includes(show.id);
  const friends = show.friendsGoing.map((id) => personById(id)!).filter(Boolean);
  return (
    // The row and its save button are siblings, so the button isn't nested inside another one.
    <View style={styles.showRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${show.artist}, ${show.venue}`} onPress={onPress ?? (() => router.push(`/show/${show.id}`))} style={styles.showText}>
        <Text style={type.bodyRow}>{title ?? show.artist}</Text>
        <Text style={type.monoMeta}>{meta ?? `${show.venue} · ${formatWeekday(show.date)}`}</Text>
        {friends.length > 0 ? (
          <View style={styles.friendsGoing}>
            <View style={styles.avatarStack}>
              {friends.map((person, index) => (
                <MiniAvatar key={person.id} initial={person.name[0]} style={index < friends.length - 1 && styles.stackOverlap} />
              ))}
            </View>
            <Text style={type.bodyHelper}>{goingLine(friends.map((person) => person.name.split(" ")[0]))}</Text>
          </View>
        ) : null}
      </Pressable>
      <View style={styles.showRight}>
        <Text style={type.monoMeta}>{show.distance}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? `Saved ${show.artist}. Tap to remove` : `Save ${show.artist}`}
          accessibilityState={{ selected: saved }}
          onPress={() => toggleSavedShow(show.id)}
          style={styles.saveButton}
        >
          <Image source={saved ? ICONS.check : ICONS.plus} style={styles.icon24} />
        </Pressable>
      </View>
    </View>
  );
}

export const goingLine = (names: string[], verb: "going" | "there" = "going") => {
  const tail = verb === "going" ? (names.length === 1 ? "is going" : "are going") : "logged this";
  if (names.length === 0) return "";
  if (names.length === 1) return `${names[0]} ${tail}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} ${tail}`;
};

// ——— avatars ———

export function MiniAvatar({ initial, style }: { initial: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.miniAvatar, style]}>
      <Text style={[type.monoLabel, styles.primary]}>{initial}</Text>
    </View>
  );
}

const AVATAR_TEXT: Record<number, object> = {
  32: { fontFamily: bridgeFonts.mono, fontSize: 12, lineHeight: 17 },
  40: { fontFamily: bridgeFonts.mono, fontSize: 13, lineHeight: 19 },
  72: { fontFamily: bridgeFonts.mono, fontSize: 20, lineHeight: 29 },
  96: { fontFamily: bridgeFonts.mono, fontSize: 20, lineHeight: 29 },
};

export function Avatar({ name, size = 40, photoUri, quiet, ring }: { name: string; size?: 32 | 40 | 72 | 96; photoUri?: string | null; quiet?: boolean; ring?: boolean }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (photoUri) return <Image source={{ uri: photoUri }} contentFit="cover" style={shape} />;
  const large = size >= 72;
  return (
    <View style={[styles.avatar, shape, quiet && styles.avatarQuiet, ring && styles.avatarRing]}>
      <Text style={[AVATAR_TEXT[size], { color: large || quiet ? bridge.labelSecondary : bridge.labelPrimary }]}>{getInitials(name)}</Text>
    </View>
  );
}

// ——— rating ———

// Five dots. Small (10pt) for display, large (22pt outlines) for setting it.
export function Rating({ value, size = "small", onChange }: { value: number; size?: "small" | "large" | "medium"; onChange?: (value: number) => void }) {
  const dot = size === "large" ? 22 : size === "medium" ? 16 : 10;
  const gap = size === "large" ? 10 : size === "medium" ? 9 : 6;
  return (
    <View style={[styles.rating, { gap }]} accessibilityRole={onChange ? "adjustable" : "text"} accessibilityLabel={`rating ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((index) => {
        const on = index <= value;
        const style = [
          { width: dot, height: dot, borderRadius: dot / 2 },
          size === "large" ? (on ? styles.dotOn : styles.dotOutline) : on ? styles.dotOn : styles.dotOff,
        ];
        return onChange ? (
          <Pressable key={index} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${index} of 5`} onPress={() => onChange(index === value ? index - 1 : index)}>
            <View style={style} />
          </Pressable>
        ) : (
          <View key={index} style={style} />
        );
      })}
    </View>
  );
}

// ——— controls ———

export function Toggle({ value, onChange, disabled, label }: { value: boolean; onChange: (value: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      hitSlop={8}
    >
      <Image source={disabled ? ICONS.toggleDisabled : value ? ICONS.toggleOn : ICONS.toggleOff} style={styles.toggle} />
    </Pressable>
  );
}

// Pill segmented control. "large" is the 48pt discover one, "small" the 40pt year / friends one.
export function Segmented<T extends string>({ options, value, onChange, size = "large" }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void; size?: "large" | "small" }) {
  return (
    <View style={[styles.segmented, size === "small" && styles.segmentedSmall]}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, size === "small" && styles.segmentSmall, on && styles.segmentOn]}
          >
            <Text style={size === "small" ? [type.monoLabel, on && styles.primary] : [type.bodyHelper, on && styles.primary]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Search results filter chip: filled when active.
export function FilterChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[styles.filterChip, on && styles.filterChipOn]}>
      <Text style={[type.bodyDefault, { color: on ? bridge.bgBase : bridge.labelSecondary }]}>{label}</Text>
    </Pressable>
  );
}

// The search field used by search and log-a-show.
export function SearchField({ value, onChangeText, placeholder, autoFocus, onSubmit }: { value: string; onChangeText: (text: string) => void; placeholder: string; autoFocus?: boolean; onSubmit?: () => void }) {
  return (
    <View style={styles.searchField}>
      <Image source={ICONS.search} style={styles.icon17} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        accessibilityLabel={placeholder}
        placeholderTextColor={bridge.labelTertiary}
        selectionColor={bridge.accent}
        style={[type.bodyDefault, styles.searchInput, noWebOutline]}
      />
      {value ? (
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText("")}>
          <Image source={ICONS.clear} style={styles.icon18} />
        </Pressable>
      ) : null}
    </View>
  );
}

export const noWebOutline = (Platform.OS === "web" ? { outlineStyle: "none" } : {}) as object;

// ——— grouped rows (settings, edit, log a show) ———

export function Group({ label, footer, children, style }: { label?: string; footer?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.group, style]}>
      {label ? <Text style={type.monoSection}>{label}</Text> : null}
      <View style={styles.card}>{children}</View>
      {footer ? <Text style={[type.monoMeta, styles.groupFooter]}>{footer}</Text> : null}
    </View>
  );
}

type RowProps = {
  label: string;
  sublabel?: string;
  value?: string;
  onPress?: () => void;
  chevron?: boolean;
  toggle?: { value: boolean; onChange: (value: boolean) => void; disabled?: boolean };
  checked?: boolean;
  last?: boolean;
  destructive?: boolean;
  action?: string; // a text action on the right, like "connect"
  valueStyle?: "mono" | "body";
  labelStyle?: "row" | "default";
};

export function Row({ label, sublabel, value, onPress, chevron = !!onPress, toggle, checked, last, destructive, action, valueStyle = "mono", labelStyle = "row" }: RowProps) {
  const content = (
    <>
      <View style={styles.rowText}>
        <Text style={[labelStyle === "row" ? type.bodyRow : type.bodyDefault, destructive && styles.destructive]}>{label}</Text>
        {sublabel ? <Text style={[type.monoMeta, styles.rowSub]}>{sublabel}</Text> : null}
      </View>
      {value ? (
        <Text style={valueStyle === "mono" ? type.monoMeta : [type.bodyDefault, styles.secondary]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {action ? <Text style={type.bodyDefault}>{action}</Text> : null}
      {toggle ? <Toggle label={label} value={toggle.value} onChange={toggle.onChange} disabled={toggle.disabled} /> : null}
      {checked ? <Image source={ICONS.check} style={styles.icon24} /> : null}
      {chevron && !toggle ? <Image source={ICONS.chevronRight} style={styles.icon24} /> : null}
    </>
  );
  const style = [styles.row, !last && styles.rowDivider];
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label} onPress={onPress} style={style}>
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

// ——— sheets ———

// Bottom sheet over a 60% black scrim, with a grabber.
export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.sheetRoot}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.scrim} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
          <View style={styles.grabber} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

// For routes presented as sheets (log a show, visibility): the scrim is part of the screen.
export function SheetScreen({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.sheetRoot}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose ?? goBack} style={styles.scrim} />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
        <View style={styles.grabber} />
        {children}
      </View>
    </View>
  );
}

// ——— status lines ———

// The quiet offline line under a title (10.1).
export function OfflineLine({ text }: { text: string }) {
  return (
    <View style={styles.offline}>
      <View style={styles.offlineDot} />
      <Text style={type.monoMeta}>{text}</Text>
    </View>
  );
}

export function EmptyState({ title, body, children, style }: { title: string; body?: string; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.empty, style]}>
      <Text style={[type.headingCard, styles.center]}>{title}</Text>
      {body ? <Text style={[type.bodyRow, styles.secondary, styles.center]}>{body}</Text> : null}
      {children}
    </View>
  );
}

export function SmallButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={[styles.smallButton, disabled && styles.disabledBorder]}>
      <Text style={[type.bodyDefault, disabled && styles.disabled]}>{label}</Text>
    </Pressable>
  );
}

export const shared = StyleSheet.create({
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  tertiary: { color: bridge.labelTertiary },
  margin: { paddingHorizontal: BRIDGE_MARGIN },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dashes: { position: "absolute", left: 0, right: 0, bottom: 0, height: 1, flexDirection: "row", gap: 2, overflow: "hidden" },
  dash: { width: 3, height: 1 },
  screen: { flex: 1, backgroundColor: bridge.bgBase, overflow: "hidden" },
  primary: { color: bridge.labelPrimary },
  secondary: { color: bridge.labelSecondary },
  tertiary: { color: bridge.labelTertiary },
  disabled: { color: bridge.labelTertiary },
  disabledBorder: { borderColor: bridge.labelTertiary },
  destructive: { color: bridge.destructive },
  center: { textAlign: "center" },
  icon24: { width: 24, height: 24 },
  icon18: { width: 18, height: 18 },
  icon17: { width: 17, height: 17 },
  tabBar: {
    flexDirection: "row",
    paddingTop: 14,
    paddingHorizontal: 4,
    backgroundColor: bridge.bgSurface,
  },
  tab: { flex: 1, alignItems: "center", height: 24 },
  tabPlus: { width: 24, height: 24 },
  tabPlusH: { position: "absolute", left: 3, top: 11.25, width: 18, height: 1.5, backgroundColor: bridge.labelTertiary },
  tabPlusV: { position: "absolute", left: 11.25, top: 3, width: 1.5, height: 18, backgroundColor: bridge.labelTertiary },
  tabPlusOn: { backgroundColor: bridge.accent },
  topBar: {
    height: 60,
    paddingHorizontal: BRIDGE_MARGIN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topSide: { minWidth: 120, height: 44, flexDirection: "row", alignItems: "center" },
  topRight: { justifyContent: "flex-end", gap: 16 },
  iconButton: { minWidth: 44, height: 44, justifyContent: "center" },
  title: { paddingTop: 8, paddingHorizontal: BRIDGE_MARGIN },
  sectionLabel: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 22 },
  photo: { overflow: "hidden", backgroundColor: bridge.bgSurface },
  diaryRow: { height: 120, paddingVertical: 16, flexDirection: "row", alignItems: "center", gap: 16 },
  diaryText: { flex: 1, gap: 6 },
  diaryPhoto: { width: 88, height: 88 },
  showRow: {
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: bridge.separator,
  },
  showText: { flex: 1, gap: 4 },
  friendsGoing: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 4 },
  avatarStack: { flexDirection: "row" },
  stackOverlap: { marginRight: -6 },
  showRight: { alignItems: "flex-end", gap: 4 },
  saveButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: bridge.bgBase,
    backgroundColor: bridge.bgRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: { backgroundColor: bridge.bgRaised, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarQuiet: { backgroundColor: bridge.bgSurface },
  avatarRing: { borderWidth: 2, borderColor: bridge.bgBase },
  rating: { flexDirection: "row", alignItems: "center" },
  dotOn: { backgroundColor: bridge.labelPrimary },
  dotOff: { backgroundColor: bridge.separator },
  dotOutline: { borderWidth: 1.5, borderColor: bridge.labelTertiary },
  toggle: { width: 51, height: 31 },
  segmented: { height: 48, padding: 4, borderRadius: 999, backgroundColor: bridge.bgSurface, flexDirection: "row" },
  segmentedSmall: { height: 40 },
  segment: { flex: 1, height: 40, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  segmentSmall: { height: 32 },
  segmentOn: { backgroundColor: bridge.bgRaised },
  filterChip: { height: 32, paddingHorizontal: 14, borderRadius: 999, backgroundColor: bridge.bgSurface, justifyContent: "center" },
  filterChipOn: { backgroundColor: bridge.labelPrimary },
  searchField: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: bridge.bgSurface,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, height: 44 },
  group: { gap: 8 },
  card: { borderRadius: 8, backgroundColor: bridge.bgSurface, overflow: "hidden" },
  groupFooter: { paddingTop: 0 },
  row: { minHeight: 52, paddingLeft: 16, paddingRight: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: bridge.separator },
  rowText: { flex: 1, gap: 2 },
  rowSub: { marginTop: 0 },
  sheetRoot: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: bridge.scrim },
  sheet: {
    paddingTop: 12,
    paddingHorizontal: BRIDGE_MARGIN,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: bridge.bgSurface,
  },
  grabber: { alignSelf: "center", width: 36, height: 5, borderRadius: 3, backgroundColor: bridge.separator, marginBottom: 16 },
  offline: { flexDirection: "row", alignItems: "center", gap: 8 },
  offlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: bridge.labelTertiary },
  empty: { alignItems: "center", justifyContent: "center", gap: 10 },
  smallButton: {
    height: 44,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: bridge.labelPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
});
