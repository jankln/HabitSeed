import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';

// Dismiss any auth popup left open from a previous (e.g. cancelled) attempt.
WebBrowser.maybeCompleteAuthSession();

/**
 * Sign in with Google via the system browser, then exchange the returned PKCE
 * `code` for a Supabase session. Returns an error message on failure, or null
 * when the user cancelled or the sign-in succeeded.
 *
 * The redirect lands on the app's deep link (`habitseed://auth/callback`), which
 * must be added to Supabase → Authentication → URL Configuration → Redirect URLs.
 */
export async function signInWithGoogle(): Promise<{ error?: string }> {
  const redirectTo = Linking.createURL('auth/callback');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) return { error: error.message };
  if (!data?.url) return { error: 'Could not start Google sign-in.' };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return {}; // user dismissed/cancelled

  const code = new URL(result.url).searchParams.get('code');
  if (!code) return { error: 'No authorization code returned.' };

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  return exchangeError ? { error: exchangeError.message } : {};
}
