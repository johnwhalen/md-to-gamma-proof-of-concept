import { NextResponse } from 'next/server';
import type { GammaTheme, ApiError } from '@/lib/gamma/types';

/**
 * GET /api/gamma/themes
 *
 * Fetches the list of available themes from Gamma API.
 * Returns both standard (global) and custom (workspace-specific) themes.
 *
 * @returns {Promise<NextResponse<GammaTheme[] | ApiError>>}
 */
export async function GET(): Promise<NextResponse<{ data: GammaTheme[] } | ApiError>> {
  try {
    const apiKey = process.env.GAMMA_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GAMMA_API_KEY not configured' },
        { status: 500 }
      );
    }

    const response = await fetch('https://public-api.gamma.app/v1.0/themes', {
      headers: {
        'X-API-KEY': apiKey,
      },
      cache: 'no-store', // Don't cache theme requests
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gamma API error:', response.status, errorText);

      return NextResponse.json(
        {
          error: `Failed to fetch themes: ${response.statusText}`,
          statusCode: response.status,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Network error fetching themes:', error);
    return NextResponse.json(
      { error: 'Network error connecting to Gamma API' },
      { status: 500 }
    );
  }
}
