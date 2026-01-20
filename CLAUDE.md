# Gamma Presentation Tool - Project Context

## Project Overview

**Purpose**: A proof-of-concept web application that integrates with the Gamma API to automatically generate presentations from markdown content.

**Target Use Case**: Users paste or upload markdown files, configure presentation options, and generate professional slides using Gamma's AI-powered presentation builder.

**Tech Stack**:
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- ShadCN UI Components
- Gamma API v1.0
- React Markdown

---

## Architecture

### Multi-Step Wizard Pattern

The application uses a **URL-based state management** approach where each wizard step is a separate page route:

1. **Step 1** (`/wizard/step1`) - Markdown Input
   - User pastes or uploads markdown content
   - Live character count validation
   - Optional preview toggle

2. **Step 2** (`/wizard/step2`) - Configuration
   - Number of cards slider (5-20)
   - Dimensions dropdown (16:9, 4:3, fluid)
   - Tone and audience text inputs
   - Theme selector (fetches from API)

3. **Step 3** (`/wizard/step3`) - Generation & Polling
   - Calls POST `/api/gamma/generate`
   - Polls GET `/api/gamma/status/[id]` every 10 seconds
   - Displays loading states and progress messages
   - Handles timeout (5 minutes) and errors

4. **Step 4** (`/wizard/step4`) - Results
   - Displays Gamma URL (clickable)
   - PPTX download button
   - "Create Another" button to restart

### State Flow
```
Step 1 → Step 2: ?markdown=base64(content)
Step 2 → Step 3: ?markdown=base64&config={"numCards":10,...}
Step 3 → Step 4: ?generationId=abc123
```

**Benefits of URL-based state**:
- Browser back/forward works naturally
- States are bookmarkable/shareable
- No complex context providers needed
- Easy to debug (inspect URL params)

---

## File Structure

```
gamma-presentation-tool/
├── app/
│   ├── layout.tsx                  # Root layout with metadata
│   ├── page.tsx                    # Redirects to /wizard/step1
│   ├── api/gamma/                  # Server-side API routes
│   │   ├── themes/route.ts        # GET /api/gamma/themes
│   │   ├── generate/route.ts      # POST /api/gamma/generate
│   │   └── status/[id]/route.ts   # GET /api/gamma/status/[id]
│   └── wizard/
│       ├── layout.tsx              # Wizard wrapper with progress bar
│       ├── step1/page.tsx          # Markdown input page
│       ├── step2/page.tsx          # Configuration form page
│       ├── step3/page.tsx          # Generation + polling page
│       └── step4/page.tsx          # Results display page
│
├── components/
│   ├── wizard/                     # Custom wizard components
│   │   ├── WizardProgress.tsx     # Progress indicator (1→2→3→4)
│   │   ├── MarkdownInput.tsx      # Textarea + file upload
│   │   ├── MarkdownPreview.tsx    # Markdown renderer
│   │   ├── ConfigForm.tsx         # Configuration form with validation
│   │   ├── GenerationStatus.tsx   # Polling status display
│   │   └── ResultsDisplay.tsx     # Success page content
│   └── ui/                         # ShadCN UI components (auto-generated)
│       ├── button.tsx
│       ├── input.tsx
│       ├── card.tsx
│       ├── select.tsx
│       ├── slider.tsx
│       ├── progress.tsx
│       ├── textarea.tsx
│       ├── label.tsx
│       └── sonner.tsx             # Toast notifications
│
├── lib/
│   ├── gamma/
│   │   └── types.ts               # Gamma API TypeScript types
│   └── utils.ts                   # Utility functions (from ShadCN)
│
├── .env.local                      # Environment variables (GAMMA_API_KEY)
├── CLAUDE.md                       # This file
└── README.md                       # User-facing documentation
```

---

## Development Guidelines

### Adding New Wizard Steps

To add a new step to the wizard:

1. Create new page in [app/wizard/stepN/page.tsx](app/wizard/stepN/page.tsx)
2. Update [WizardProgress](components/wizard/WizardProgress.tsx) to show the new step
3. Update URL params to pass data between steps
4. Handle navigation to/from the new step

### Creating API Routes

All Gamma API calls must go through server-side API routes to keep the API key secure:

1. Create route file in [app/api/gamma/](app/api/gamma/)
2. Import types from [@/lib/gamma/types](lib/gamma/types.ts)
3. Access API key via `process.env.GAMMA_API_KEY`
4. Add error handling for all failure cases
5. Return `NextResponse.json()` with proper status codes

**Example pattern**:
```typescript
export async function GET() {
  const apiKey = process.env.GAMMA_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  const response = await fetch('https://public-api.gamma.app/v1.0/...', {
    headers: { 'X-API-KEY': apiKey }
  });

  if (!response.ok) {
    return NextResponse.json({ error: 'Request failed' }, { status: response.status });
  }

  return NextResponse.json(await response.json());
}
```

### Error Handling Conventions

**Three-tier error handling**:

1. **Client-side validation** (before API calls)
   - Validate form inputs with Zod schemas
   - Check markdown length (max 400k characters)
   - Show inline error messages

2. **API route errors** (server-side)
   - Catch network errors
   - Handle non-200 responses
   - Log errors to console
   - Return structured error responses

3. **UI error states** (user-facing)
   - Display toast notifications for transient errors
   - Show error pages with retry buttons
   - Handle timeouts gracefully
   - Provide helpful error messages

### State Management Approach

**URL Search Params** for wizard data flow:
- Use `searchParams` to read data on server components
- Use `useSearchParams()` hook for client components
- Base64 encode large data (markdown content)
- JSON stringify config objects

**Example**:
```typescript
// Step 1 → Step 2
const markdown = Buffer.from(content).toString('base64');
router.push(`/wizard/step2?markdown=${markdown}`);

// Step 2 → Reading params
const searchParams = useSearchParams();
const markdown = Buffer.from(searchParams.get('markdown') || '', 'base64').toString();
```

---

## Environment Setup

### Required Environment Variables

**.env.local** (development):
```bash
GAMMA_API_KEY=sk-gamma-xxxxxxxx
```

Get your API key from [Gamma Settings → API Keys](https://gamma.app/settings/api)

### Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type check
npm run type-check

# Lint code
npm run lint
```

### Deployment to Vercel

1. Push code to GitHub repository
2. Import project in Vercel dashboard
3. Add environment variables:
   - `GAMMA_API_KEY` = your API key
4. Deploy

---

## Gamma API Integration

### Authentication

- **Header**: `X-API-KEY` (not `Authorization` or `Bearer`)
- **Format**: `sk-gamma-xxxxxxxx`
- **Location**: Server-side only (never expose to client)

### Core Endpoints

#### 1. List Themes
```
GET https://public-api.gamma.app/v1.0/themes
```
Returns both standard and custom themes.

#### 2. Generate Presentation
```
POST https://public-api.gamma.app/v1.0/generations
```
**Body**:
```json
{
  "inputText": "markdown content here",
  "textMode": "preserve",
  "format": "presentation",
  "themeId": "custom-theme-id",
  "numCards": 10,
  "exportAs": "pptx",
  "cardOptions": {
    "dimensions": "16x9"
  },
  "textOptions": {
    "tone": "professional",
    "audience": "executives"
  }
}
```

**Response**:
```json
{
  "generationId": "abc123"
}
```

#### 3. Check Generation Status
```
GET https://public-api.gamma.app/v1.0/generations/{id}
```
**Response** (pending):
```json
{
  "generationId": "abc123",
  "status": "pending"
}
```

**Response** (completed):
```json
{
  "generationId": "abc123",
  "status": "completed",
  "gammaUrl": "https://gamma.app/docs/...",
  "exports": {
    "pptx": "https://download-url..."
  },
  "credits": {
    "deducted": 150,
    "remaining": 3000
  }
}
```

### Polling Mechanism

Generations take 30-90 seconds. The app polls the status endpoint every 10 seconds:

```typescript
const pollStatus = async (generationId: string) => {
  const response = await fetch(`/api/gamma/status/${generationId}`);
  const data = await response.json();

  if (data.status === 'completed') {
    // Navigate to results
  } else if (data.status === 'failed') {
    // Show error
  } else {
    // Continue polling after 10 seconds
    setTimeout(() => pollStatus(generationId), 10000);
  }
};
```

---

## Component Architecture

### Wizard Flow Components

#### WizardProgress
- Shows steps 1-4 with current step highlighted
- Checkmarks for completed steps
- Fixed at top of wizard layout

#### MarkdownInput
- Textarea with file upload button
- Character count display
- File reader for .md and .txt files
- Preview toggle button

#### ConfigForm
- Uses ShadCN UI components:
  - Slider for numCards
  - Select for dimensions and theme
  - Input for tone and audience
- Zod validation
- Submit triggers navigation to step 3

#### GenerationStatus
- Progress bar component
- Status messages: "Generating..." → "Processing..." → "Almost done..."
- Polling logic with useEffect
- Error display with retry button
- Timeout handling (5 minutes max)

#### ResultsDisplay
- Success message
- Clickable Gamma URL link
- PPTX download button
- "Create Another" button

### ShadCN Component Usage

All form elements use ShadCN components for consistency:

```typescript
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
```

---

## Testing & Verification

### Manual Testing Checklist

**Step 1 - Input**:
- [ ] Paste small markdown text
- [ ] Paste large markdown text (test limits)
- [ ] Upload .md file
- [ ] Upload .txt file
- [ ] Toggle preview display
- [ ] Character count updates correctly
- [ ] Validation prevents empty input
- [ ] Navigation to step 2 preserves content

**Step 2 - Configuration**:
- [ ] Form displays with default values
- [ ] Theme dropdown populated from API
- [ ] numCards slider works (5-20)
- [ ] Dimensions dropdown works
- [ ] Tone and audience inputs accept text
- [ ] Back button preserves markdown
- [ ] Generate button validates and navigates

**Step 3 - Generation**:
- [ ] Generation starts automatically on mount
- [ ] Loading spinner displays
- [ ] Status messages update during polling
- [ ] Poll interval is ~10 seconds
- [ ] Success navigates to step 4
- [ ] Timeout shows error after 5 minutes
- [ ] Network errors show retry button
- [ ] Failed generation shows error details

**Step 4 - Results**:
- [ ] Gamma URL displays correctly
- [ ] URL link is clickable and opens in new tab
- [ ] PPTX download button works
- [ ] "Create Another" returns to step 1
- [ ] Page refresh works with generationId in URL

### Error Scenarios to Test

- [ ] Invalid API key (401)
- [ ] Empty markdown input (400)
- [ ] Network failure (500)
- [ ] Rate limit exceeded (429)
- [ ] Generation timeout (5 min)
- [ ] Failed generation (422)

### Mobile Testing

- [ ] Responsive layout on iPhone/Android
- [ ] Touch interactions work
- [ ] File upload works on mobile
- [ ] All buttons are tappable (44x44px min)
- [ ] Forms are usable without desktop keyboard

---

## Future Extensions

### Phase 2 Features (Not Implemented Yet)

1. **AI Transformation**
   - Add `/wizard/transform` step between step 1 and 2
   - New API route: `/api/transform` using Claude API
   - Transform unstructured content → structured markdown
   - Automatically add card breaks (`\n---\n`)
   - Optimize tone for audience

2. **Template Library**
   - Pre-made markdown structures for common presentations
   - Industry-specific templates (pitch deck, product demo, etc.)
   - Save user's own templates

3. **Batch Processing**
   - Upload multiple markdown files
   - Generate presentations in parallel
   - Download as ZIP file

4. **Generation History**
   - Add database (Supabase/PostgreSQL)
   - Save past generations with metadata
   - Re-generate or edit previous presentations

5. **Advanced Options**
   - Expose all Gamma API parameters
   - Image source selection (AI, Unsplash, Giphy)
   - Custom header/footer configuration
   - Sharing permissions control

### Integration Points for AI

To add AI transformation:

1. Create [app/api/transform/route.ts](app/api/transform/route.ts):
```typescript
export async function POST(request: Request) {
  const { markdown, audience, tone } = await request.json();

  // Call Claude API to transform markdown
  const transformed = await transformMarkdown(markdown, {
    audience,
    tone,
    addCardBreaks: true,
  });

  return NextResponse.json({ transformed });
}
```

2. Add step 1.5 page: `/wizard/transform`
3. Update wizard flow to include transformation step

---

## Resources & Documentation

### Official Documentation
- [Gamma API Docs](https://developers.gamma.app/docs)
- [Generate API Reference](https://developers.gamma.app/reference/generate-a-gamma)
- [Next.js App Router](https://nextjs.org/docs/app)
- [ShadCN UI Components](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Key API Endpoints
- Themes: `GET /v1.0/themes`
- Generate: `POST /v1.0/generations`
- Status: `GET /v1.0/generations/{id}`

### Support
- Gamma Community: https://community.gamma.app
- Gamma Help Center: https://help.gamma.app

---

## Notes for Claude Code

**When editing this project**:
- API key is in [.env.local](.env.local) - user must add their own key
- All API routes are in [app/api/gamma/](app/api/gamma/)
- Wizard pages are in [app/wizard/](app/wizard/)
- Components are in [components/wizard/](components/wizard/)
- Type definitions are centralized in [lib/gamma/types.ts](lib/gamma/types.ts)

**Common tasks**:
- To add a new wizard step: create page + update WizardProgress
- To modify API behavior: edit route files in [app/api/gamma/](app/api/gamma/)
- To change UI: edit wizard components or use different ShadCN components
- To debug: check browser console and Network tab for API calls

**Testing locally**:
1. Add GAMMA_API_KEY to [.env.local](.env.local)
2. Run `npm run dev`
3. Open http://localhost:3000
4. Follow wizard flow with test markdown content
