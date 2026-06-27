import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '@habitseed/design';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { signInWithGoogle } from '@/lib/auth';

export default function LoginScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onGoogle() {
    setError(null);
    setMessage(null);
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet (set EXPO_PUBLIC_SUPABASE_* env).');
      return;
    }
    setBusy(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) setError(error);
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setError(null);
    setMessage(null);
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet (set EXPO_PUBLIC_SUPABASE_* env).');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name || null } },
        });
        if (error) setError(error.message);
        else if (!data.session) setMessage('Check your inbox to confirm your email.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Text style={styles.logo}>🌱</Text>
      <Text style={styles.title}>HabitSeed</Text>
      <Text style={styles.subtitle}>Plant a habit. Water it daily. Watch it grow.</Text>

      <View style={styles.toggle}>
        {(['signin', 'signup'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => setMode(m)}
            style={[styles.toggleBtn, mode === m && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, mode === m && styles.toggleTextActive]}>
              {m === 'signin' ? 'Sign in' : 'Sign up'}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === 'signup' && (
        <TextInput
          style={styles.input}
          placeholder="Name"
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}
      {message && <Text style={styles.message}>{message}</Text>}

      <Pressable style={styles.button} onPress={submit} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{mode === 'signin' ? 'Sign in' : 'Create account'}</Text>
        )}
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable style={styles.googleButton} onPress={onGoogle} disabled={busy}>
        <Text style={styles.googleButtonText}>Continue with Google</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 48, textAlign: 'center' },
  title: { fontSize: 30, fontWeight: '700', textAlign: 'center', color: colors.seed[900] },
  subtitle: { textAlign: 'center', color: colors.bark[400], marginTop: 6, marginBottom: 24 },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.seed[100],
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  toggleBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: '#fff' },
  toggleText: { color: colors.bark[400], fontWeight: '600' },
  toggleTextActive: { color: colors.seed[900] },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.seed[200],
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  error: { color: '#dc2626', marginBottom: 8 },
  message: { color: colors.seed[700], marginBottom: 8 },
  button: {
    backgroundColor: colors.seed[700],
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.seed[200] },
  dividerText: { color: colors.bark[400], fontSize: 12, textTransform: 'uppercase' },
  googleButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.seed[200],
    paddingVertical: 14,
    alignItems: 'center',
  },
  googleButtonText: { color: colors.bark[900], fontWeight: '600', fontSize: 15 },
});
