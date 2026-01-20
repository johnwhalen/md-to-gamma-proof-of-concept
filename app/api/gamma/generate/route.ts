import { NextResponse } from 'next/server';
import type { GenerationRequest, GenerationResponse, ApiError } from '@/lib/gamma/types';

/**
 * POST /api/gamma/generate
 *
 * Creates a new Gamma presentation generation request.
 * This is an async operation - returns a generationId that must be polled for status.
 *
 * @param {Request} request - Contains GenerationRequest body
 * @returns {Promise<NextResponse<GenerationResponse | ApiError>>}
 */
export async function POST(request: Request): Promise<NextResponse<GenerationResponse | ApiError>> {
  try {
    const apiKey = process.env.GAMMA_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GAMMA_API_KEY not configured' },
        { status: 500 }
      );
    }

    const body: Partial<GenerationRequest> = await request.json();

    // Validate required fields
    if (!body.inputText || body.inputText.trim() === '') {
      return NextResponse.json(
        { error: 'inputText is required and cannot be empty' },
        { status: 400 }
      );
    }

    if (!body.themeId) {
      return NextResponse.json(
        { error: 'themeId is required' },
        { status: 400 }
      );
    }

    // Prepare request payload
    const payload: GenerationRequest = {
      inputText: body.inputText,
      textMode: body.textMode || 'preserve',
      format: body.format || 'presentation',
      themeId: body.themeId,
      numCards: body.numCards || 10,
      exportAs: body.exportAs || 'pptx',
      cardOptions: {
        dimensions: body.cardOptions?.dimensions || 'fluid',
      },
      textOptions: {
        tone: body.textOptions?.tone || '',
        audience: body.textOptions?.audience || '',
        amount: body.textOptions?.amount || 'medium',
        language: body.textOptions?.language || 'en',
      },
    };

    console.log('Sending generation request to Gamma API...');

    const response = await fetch('https://public-api.gamma.app/v1.0/generations', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error('Gamma API generation error:', response.status, errorData);

      return NextResponse.json(
        {
          error: errorData?.message || errorData?.error || `Generation failed: ${response.statusText}`,
          statusCode: response.status,
        },
        { status: response.status }
      );
    }

    const data: GenerationResponse = await response.json();
    console.log('Generation started:', data.generationId);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in generate API:', error);
    return NextResponse.json(
      { error: 'Network error or invalid request format' },
      { status: 500 }
    );
  }
}
