'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { WizardProgress } from '@/components/wizard/WizardProgress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, Download, Plus } from 'lucide-react';
import type { GenerationStatus } from '@/lib/gamma/types';

export default function Step4Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<GenerationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const generationId = searchParams.get('generationId');
      if (!generationId) {
        setError('Generation ID is missing');
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/gamma/status/${generationId}`);
      if (!res.ok) throw new Error('Failed to fetch results');

      const resultData: GenerationStatus = await res.json();
      setData(resultData);
    } catch (err: any) {
      setError(err.message || 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <WizardProgress currentStep={4} />
        <div className="text-center py-12">Loading results...</div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <WizardProgress currentStep={4} />
        <Card className="mt-8">
          <CardContent className="py-12">
            <p className="text-center text-red-600">{error || 'No data available'}</p>
            <div className="flex justify-center mt-4">
              <Button onClick={() => router.push('/wizard/step1')}>
                Start Over
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <WizardProgress currentStep={4} />

      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <CardTitle className="text-center">Presentation Created Successfully!</CardTitle>
          <CardDescription className="text-center">
            Your Gamma presentation is ready to view and share
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {data.gammaUrl && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Gamma URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={data.gammaUrl}
                  readOnly
                  className="flex-1 px-3 py-2 bg-gray-50 border rounded text-sm"
                />
                <Button
                  variant="outline"
                  onClick={() => window.open(data.gammaUrl, '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {data.exports?.pptx && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Download PPTX</label>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => window.open(data.exports?.pptx, '_blank')}
              >
                <Download className="w-4 h-4 mr-2" />
                Download PowerPoint
              </Button>
            </div>
          )}

          {data.credits && (
            <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm">
              <div className="flex justify-between">
                <span>Credits Used:</span>
                <span className="font-semibold">{data.credits.deducted}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Credits Remaining:</span>
                <span className="font-semibold">{data.credits.remaining}</span>
              </div>
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Button onClick={() => router.push('/wizard/step1')} size="lg">
              <Plus className="w-4 h-4 mr-2" />
              Create Another Presentation
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
