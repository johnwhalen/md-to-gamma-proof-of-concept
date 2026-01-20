'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { WizardProgress } from '@/components/wizard/WizardProgress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';
import type { GenerationStatus } from '@/lib/gamma/types';

const POLL_INTERVAL = 10000; // 10 seconds
const TIMEOUT = 300000; // 5 minutes

export default function Step3Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'generating' | 'polling' | 'completed' | 'failed' | 'timeout'>('generating');
  const [message, setMessage] = useState('Initializing generation...');
  const [progress, setProgress] = useState(0);
  const [generationId, setGenerationId] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    startGeneration();
  }, []);

  const startGeneration = async () => {
    try {
      const markdownEncoded = searchParams.get('markdown');
      const configEncoded = searchParams.get('config');

      if (!markdownEncoded || !configEncoded) {
        setError('Missing required parameters');
        setStatus('failed');
        return;
      }

      const markdown = Buffer.from(decodeURIComponent(markdownEncoded), 'base64').toString();
      const config = JSON.parse(decodeURIComponent(configEncoded));

      setMessage('Sending request to Gamma API...');
      setProgress(10);

      const res = await fetch('/api/gamma/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputText: markdown,
          themeId: config.themeId,
          numCards: config.numCards,
          textMode: 'preserve',
          format: 'presentation',
          exportAs: 'pptx',
          cardOptions: {
            dimensions: config.dimensions,
          },
          textOptions: {
            tone: config.tone,
            audience: config.audience,
          },
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Generation failed');
      }

      const data = await res.json();
      setGenerationId(data.generationId);
      setStatus('polling');
      setMessage('Generation started. This may take 30-90 seconds...');
      setProgress(20);

      pollStatus(data.generationId, Date.now());
    } catch (err: any) {
      setError(err.message || 'Failed to start generation');
      setStatus('failed');
    }
  };

  const pollStatus = async (id: string, startTime: number) => {
    try {
      const elapsed = Date.now() - startTime;

      if (elapsed > TIMEOUT) {
        setStatus('timeout');
        setMessage('Generation is taking longer than expected');
        return;
      }

      const res = await fetch(`/api/gamma/status/${id}`);
      if (!res.ok) throw new Error('Failed to check status');

      const data: GenerationStatus = await res.json();

      if (data.status === 'completed') {
        setStatus('completed');
        setMessage('Presentation generated successfully!');
        setProgress(100);
        setTimeout(() => {
          router.push(`/wizard/step4?generationId=${id}`);
        }, 1000);
      } else if (data.status === 'failed') {
        setStatus('failed');
        setError(data.error?.message || 'Generation failed');
      } else {
        // Still pending
        const progressPercent = Math.min(20 + (elapsed / TIMEOUT) * 70, 90);
        setProgress(progressPercent);

        if (elapsed < 30000) {
          setMessage('Generating slides...');
        } else if (elapsed < 60000) {
          setMessage('Processing content...');
        } else {
          setMessage('Almost done...');
        }

        setTimeout(() => pollStatus(id, startTime), POLL_INTERVAL);
      }
    } catch (err: any) {
      setError(err.message || 'Error checking status');
      setStatus('failed');
    }
  };

  const handleRetry = () => {
    setStatus('generating');
    setError('');
    setProgress(0);
    startGeneration();
  };

  return (
    <>
      <WizardProgress currentStep={3} />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Generating Presentation</CardTitle>
          <CardDescription>
            {status === 'failed' || status === 'timeout'
              ? 'Something went wrong'
              : 'Please wait while we create your presentation'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {(status === 'generating' || status === 'polling') && (
            <>
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{message}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Generation ID: {generationId || 'Pending...'}
              </p>
            </>
          )}

          {status === 'completed' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-lg font-semibold">Presentation Created!</p>
              <p className="text-sm text-muted-foreground mt-2">Redirecting to results...</p>
            </div>
          )}

          {(status === 'failed' || status === 'timeout') && (
            <>
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <p className="text-lg font-semibold">
                  {status === 'timeout' ? 'Timeout' : 'Generation Failed'}
                </p>
                {error && (
                  <p className="text-sm text-red-600 mt-2 bg-red-50 border border-red-200 rounded p-3">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex justify-center gap-4">
                <Button onClick={() => router.push('/wizard/step2')} variant="outline">
                  Back to Configuration
                </Button>
                <Button onClick={handleRetry}>
                  Try Again
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
