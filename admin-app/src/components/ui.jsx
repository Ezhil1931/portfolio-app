import { useState } from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { C, F, BW, MAX_WIDTH } from '../theme';

/* Hard offset shadow (brutalist) – a solid block behind the content */
export function Brutal({ children, shadow = 6, shadowColor = C.black, bg = C.navy, style, innerStyle, pressed }) {
  const off = pressed ? 0 : shadow;
  return (
    <View style={[{ marginRight: shadow, marginBottom: shadow }, style]}>
      <View
        style={{
          position: 'absolute', top: shadow, left: shadow, right: -shadow, bottom: -shadow,
          backgroundColor: shadowColor,
        }}
      />
      <View
        style={[
          { borderWidth: BW, borderColor: C.black, backgroundColor: bg },
          pressed && { transform: [{ translateX: shadow - off }, { translateY: shadow - off }] },
          innerStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

/* Block button – same look as the website buttons */
const VARIANTS = {
  primary: { bg: C.orange, fg: C.black },
  dark: { bg: C.navy, fg: C.white },
  light: { bg: C.white, fg: C.black },
  yellow: { bg: C.yellow, fg: C.black },
};

export function Button({ title, onPress, variant = 'primary', icon, disabled, loading, small, style }) {
  const v = VARIANTS[variant];
  const shadow = small ? 3 : 4;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={style} accessibilityRole='button'>
      {({ pressed }) => (
        <Brutal shadow={shadow} bg={v.bg} pressed={pressed} style={{ opacity: disabled ? 0.5 : 1 }}
          innerStyle={[styles.btn, small && styles.btnSmall]}>
          {loading ? <ActivityIndicator color={v.fg} size='small' /> : icon}
          <Text style={[styles.btnText, small && styles.btnTextSmall, { color: v.fg }]}>{title}</Text>
        </Brutal>
      )}
    </Pressable>
  );
}

/* [01][ TITLE ] block – same as the website section titles */
export function TitleBox({ num, title, shadowColor = C.black }) {
  return (
    <Brutal shadow={4} shadowColor={shadowColor} bg={C.orange} style={{ alignSelf: 'flex-start' }}
      innerStyle={{ flexDirection: 'row' }}>
      <View style={styles.titleNum}><Text style={styles.titleNumText}>{num}</Text></View>
      <Text style={styles.titleText}>{title}</Text>
    </Brutal>
  );
}

export function Field({ label, multiline, style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholderTextColor='#8a8a8a'
        style={[styles.input, multiline && styles.inputMulti, focus && styles.inputFocus]}
      />
    </View>
  );
}

export function Badge({ text, color = C.yellow }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

export function Notice({ text, type = 'error' }) {
  if (!text) return null;
  const ok = type === 'success';
  return (
    <View style={[styles.notice, ok ? styles.noticeOk : styles.noticeErr]}>
      <Text style={[styles.noticeText, { color: ok ? C.black : C.errorText }]}>{text}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

/* Centered, max-width, scrollable page with pull-to-refresh */
export function Screen({ children, refreshing, onRefresh, bg = C.cyan }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={styles.screen}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
      keyboardShouldPersistTaps='handled'
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
}

export function Loading({ text = 'Loading…' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={C.navy} />
      <Text style={styles.loadingText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 18 },
  btnSmall: { paddingVertical: 7, paddingHorizontal: 12, gap: 6 },
  btnText: { fontFamily: F.semi, fontSize: 15 },
  btnTextSmall: { fontSize: 13 },

  titleNum: { backgroundColor: C.black, paddingHorizontal: 10, justifyContent: 'center' },
  titleNumText: { fontFamily: F.xbold, color: C.yellow, fontSize: 13, letterSpacing: 1 },
  titleText: { fontFamily: F.xbold, color: C.black, fontSize: 17, letterSpacing: 1, paddingHorizontal: 14, paddingVertical: 5, textTransform: 'uppercase' },

  label: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  input: { fontFamily: F.regular, fontSize: 15, color: C.black, backgroundColor: C.white, borderWidth: 2, borderColor: C.black, paddingHorizontal: 12, paddingVertical: 10 },
  inputMulti: { minHeight: 110, textAlignVertical: 'top' },
  inputFocus: { backgroundColor: '#fffde0', borderColor: C.orange },

  badge: { borderWidth: 2, borderColor: C.black, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeText: { fontFamily: F.bold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: C.black },

  notice: { borderWidth: 2, paddingHorizontal: 12, paddingVertical: 10 },
  noticeErr: { backgroundColor: C.errorBg, borderColor: C.red },
  noticeOk: { backgroundColor: '#fbfcc9', borderColor: C.black },
  noticeText: { fontFamily: F.semi, fontSize: 13 },

  chip: { borderWidth: 2, borderColor: C.black, backgroundColor: C.white, paddingHorizontal: 12, paddingVertical: 5 },
  chipActive: { backgroundColor: C.yellow },
  chipText: { fontFamily: F.bold, fontSize: 12, color: C.black, textTransform: 'uppercase', letterSpacing: 0.8 },

  screen: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  inner: { width: '100%', maxWidth: MAX_WIDTH, gap: 18 },

  loading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16 },
  loadingText: { fontFamily: F.medium, color: C.navy, fontSize: 14 },
});
