import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * OAuth / magic-link callback. Supabase redirects here with a `code` after the
 * user authorises with Google; we exchange it for a session cookie and forward
 * to the dashboard (or the `next` param, validated to stay on this site).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const error = searchParams.get('error_description') ?? searchParams.get('error');

  // Only allow same-origin relative redirects to avoid an open redirect.
  const nextParam = searchParams.get('next') ?? '/dashboard';
  const next = nextParam.startsWith('/') ? nextParam : '/dashboard';

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error)}`);
  }

  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (!exchangeError) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`,
    );
  }

  return NextResponse.redirect(`${origin}/login`);
}
