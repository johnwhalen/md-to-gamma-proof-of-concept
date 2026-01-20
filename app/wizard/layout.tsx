import { WizardProgress } from '@/components/wizard/WizardProgress';

export default function WizardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-5xl mx-auto px-4">
        <header className="py-8">
          <h1 className="text-3xl font-bold text-center mb-2">
            Gamma Presentation Generator
          </h1>
          <p className="text-center text-muted-foreground">
            Create professional presentations from markdown
          </p>
        </header>
        {children}
      </div>
    </div>
  );
}
