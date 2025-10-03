// src/app/api/auth/google/callback/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // Handle OAuth error
  if (error) {
    console.error('Google OAuth error:', error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_URL}/settings/preferences?tab=calendar&error=${encodeURIComponent(error)}`
    );
  }

  // Handle missing authorization code
  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_URL}/settings/preferences?tab=calendar&error=no_authorization_code`
    );
  }

  // Redirect back to settings with the authorization code
  // The frontend will handle calling the connect API
  const redirectUrl = new URL(`${process.env.NEXT_PUBLIC_URL}/settings/preferences`);
  redirectUrl.searchParams.set('tab', 'calendar');
  redirectUrl.searchParams.set('code', code);
  redirectUrl.searchParams.set('provider', 'google');
  
  return NextResponse.redirect(redirectUrl.toString());
}