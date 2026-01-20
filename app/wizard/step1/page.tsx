'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WizardProgress } from '@/components/wizard/WizardProgress';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Upload } from 'lucide-react';

const MAX_CHARS = 400000;

export default function Step1Page() {
  const router = useRouter();
  const [markdown, setMarkdown] = useState('');
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content.length > MAX_CHARS) {
        setError(`File is too large. Maximum ${MAX_CHARS.toLocaleString()} characters allowed.`);
      } else {
        setMarkdown(content);
        setError('');
      }
    };
    reader.readAsText(file);
  };

  const handleNext = () => {
    if (!markdown.trim()) {
      setError('Please enter some markdown content');
      return;
    }

    if (markdown.length > MAX_CHARS) {
      setError(`Content is too long. Maximum ${MAX_CHARS.toLocaleString()} characters allowed.`);
      return;
    }

    // Encode markdown as base64 for URL
    const encoded = Buffer.from(markdown).toString('base64');
    router.push(`/wizard/step2?markdown=${encodeURIComponent(encoded)}`);
  };

  return (
    <>
      <WizardProgress currentStep={1} />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Enter Markdown Content</CardTitle>
          <CardDescription>
            Paste or upload your markdown content to create a presentation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="markdown-input">Markdown Content</Label>
            <Textarea
              id="markdown-input"
              value={markdown}
              onChange={(e) => {
                setMarkdown(e.target.value);
                setError('');
              }}
              placeholder="# My Presentation&#10;&#10;## Slide 1&#10;- Point 1&#10;- Point 2&#10;&#10;---&#10;&#10;## Slide 2&#10;- More content..."
              className="min-h-[400px] font-mono text-sm"
            />
            <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
              <span>
                {markdown.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
              </span>
              {markdown.length > MAX_CHARS * 0.9 && (
                <span className="text-orange-500">Approaching character limit</span>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="file-upload">Or Upload File</Label>
            <div className="mt-2">
              <Button variant="outline" className="w-full" asChild>
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload .md or .txt file
                  <input
                    id="file-upload"
                    type="file"
                    accept=".md,.txt,.markdown"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </Button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-500 bg-red-50 border border-red-200 rounded p-3">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-4">
            <Button onClick={handleNext} size="lg">
              Next: Configure
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
