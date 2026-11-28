import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { Brutal, Button, Field, Notice, TitleBox } from '../components/ui';
import { C, F } from '../theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) setError('Login failed. Check your email and password.');
    // On success the root layout switches to the admin tabs automatically
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps='handled'>
          <View style={styles.inner}>
            <View style={styles.brandRow}>
              <Image source={require('../../assets/logo-mark.png')} style={styles.logo} accessibilityIgnoresInvertColors />
              <Text style={styles.brand}>Ezhil<Text style={{ color: C.orange }}>.</Text></Text>
            </View>
            <TitleBox num='00' title='Admin Panel' shadowColor={C.cyan} />
            <Text style={styles.sub}>Manage your portfolio projects, messages and resume.</Text>

            <Brutal shadow={8} shadowColor={C.cyan} bg={C.white}>
              <View style={styles.cardHead}>
                <Feather name='lock' size={16} color={C.black} />
                <Text style={styles.cardTitle}>Sign in</Text>
              </View>
              <View style={styles.form}>
                <Field
                  label='Email' value={email} onChangeText={setEmail} placeholder='you@example.com'
                  autoCapitalize='none' autoComplete='email' keyboardType='email-address' textContentType='username'
                />
                <Field
                  label='Password' value={password} onChangeText={setPassword} placeholder='Your password'
                  secureTextEntry autoComplete='password' textContentType='password' onSubmitEditing={signIn}
                />
                <Notice text={error} />
                <Button
                  title={busy ? 'Signing in…' : 'Sign in'} onPress={signIn} loading={busy}
                  icon={busy ? null : <Feather name='log-in' size={16} color={C.black} />}
                />
              </View>
            </Brutal>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.navy },
  wrap: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  inner: { width: '100%', maxWidth: 440, gap: 18 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 56, height: 56 },
  brand: { fontFamily: F.display, fontSize: 30, color: C.yellow },
  sub: { fontFamily: F.regular, fontSize: 14, lineHeight: 21, color: 'rgba(255,255,255,0.8)' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.orange, borderBottomWidth: 3, borderColor: C.black, paddingHorizontal: 16, paddingVertical: 11 },
  cardTitle: { fontFamily: F.xbold, fontSize: 15, letterSpacing: 1, textTransform: 'uppercase', color: C.black },
  form: { padding: 16, gap: 14 },
});
