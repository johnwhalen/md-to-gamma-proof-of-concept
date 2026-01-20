import { NextResponse } from 'next/server';
import type { GenerationStatus, ApiError } from '@/lib/gamma/types';

/**
 * GET /api/gamma/status/[id]
 *
 * Polls the status of a Gamma generation request.
 * Called repeatedly until status is 'completed' or 'failed'.
 *
 * @param {Request} request - The request object
 * @param {Object} params - Route params containing generation ID
 * @returns {Promise<NextResponse<GenerationStatus | ApiError>>}
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<GenerationStatus | ApiError>> {
  try {
    const apiKey = process.env.GAMMA_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GAMMA_API_KEY not configured' },
        { status: 500 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Generation ID is required' },
        { status: 400 }
      );
    }

    const response = await fetch(
      `https://public-api.gamma.app/v1.0/generations/${id}`,
      {
        headers: {
          'X-API-KEY': apiKey,
        },
        cache: 'no-store', // Don't cache status requests
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('Gamma API status error:', response.status, errorData);

      return NextResponse.json(
        {
          error: errorData?.message || `Failed to fetch status: ${response.statusText}`,
          statusCode: response.status,
        },
        { status: response.status }
      );
    }

    const data: GenerationStatus = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching generation status:', error);
    return NextResponse.json(
      { error: 'Network error connecting to Gamma API' },
      { status: 500 }
    );
  }
}
