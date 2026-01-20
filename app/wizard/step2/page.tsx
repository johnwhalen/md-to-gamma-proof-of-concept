'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { WizardProgress } from '@/components/wizard/WizardProgress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import type { GammaTheme } from '@/lib/gamma/types';

export default function Step2Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [themes, setThemes] = useState<GammaTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [config, setConfig] = useState({
    numCards: 10,
    dimensions: 'fluid' as 'fluid' | '16x9' | '4x3',
    tone: '',
    audience: '',
    themeId: '',
  });

  useEffect(() => {
    fetchThemes();
  }, []);

  const fetchThemes = async () => {
    try {
      const res = await fetch('/api/gamma/themes');
      if (!res.ok) throw new Error('Failed to fetch themes');
      const data = await res.json();
      setThemes(data.data || []);
      // Set first custom theme as default, or first theme
      const defaultTheme = data.data?.find((t: GammaTheme) => t.type === 'custom') || data.data?.[0];
      if (defaultTheme) {
        setConfig((prev) => ({ ...prev, themeId: defaultTheme.id }));
      }
    } catch (err) {
      setError('Failed to load themes. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/wizard/step1');
  };

  const handleGenerate = () => {
    if (!config.themeId) {
      setError('Please select a theme');
      return;
    }

    const markdown = searchParams.get('markdown');
    if (!markdown) {
      setError('Markdown content is missing');
      return;
    }

    const configEncoded = encodeURIComponent(JSON.stringify(config));
    router.push(`/wizard/step3?markdown=${markdown}&config=${configEncoded}`);
  };

  if (loading) {
    return (
      <>
        <WizardProgress currentStep={2} />
        <div className="text-center py-12">Loading themes...</div>
      </>
    );
  }

  return (
    <>
      <WizardProgress currentStep={2} />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Configure Presentation</CardTitle>
          <CardDescription>
            Customize your presentation settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="theme">Theme</Label>
            <Select value={config.themeId} onValueChange={(value) => setConfig({ ...config, themeId: value })}>
              <SelectTrigger id="theme">
                <SelectValue placeholder="Select a theme" />
              </SelectTrigger>
              <SelectContent>
                {themes.map((theme) => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name} {theme.type === 'custom' && '(Custom)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="num-cards">Number of Cards: {config.numCards}</Label>
            <Slider
              id="num-cards"
              min={5}
              max={20}
              step={1}
              value={[config.numCards]}
              onValueChange={([value]) => setConfig({ ...config, numCards: value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dimensions">Dimensions</Label>
            <Select value={config.dimensions} onValueChange={(value: any) => setConfig({ ...config, dimensions: value })}>
              <SelectTrigger id="dimensions">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fluid">Fluid</SelectItem>
                <SelectItem value="16x9">16:9 (Widescreen)</SelectItem>
                <SelectItem value="4x3">4:3 (Standard)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tone">Tone (Optional)</Label>
            <Input
              id="tone"
              value={config.tone}
              onChange={(e) => setConfig({ ...config, tone: e.target.value })}
              placeholder="e.g., professional, inspiring, casual"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience">Audience (Optional)</Label>
            <Input
              id="audience"
              value={config.audience}
              onChange={(e) => setConfig({ ...config, audience: e.target.value })}
              placeholder="e.g., business executives, students"
            />
          </div>

          {error && (
            <div className="text-sm text-red-500 bg-red-50 border border-red-200 rounded p-3">
              {error}
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button onClick={handleBack} variant="outline">
              Back
            </Button>
            <Button onClick={handleGenerate} size="lg">
              Generate Presentation
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
