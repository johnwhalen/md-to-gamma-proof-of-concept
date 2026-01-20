# Gamma Presentation Generator

A Next.js web application that generates professional presentations from markdown content using the Gamma API.

## Features

- 🎨 **Multi-Step Wizard Interface** - Intuitive 4-step process for creating presentations
- 📝 **Markdown Input** - Paste or upload markdown files
- ⚙️ **Customizable Options** - Configure slides, dimensions, tone, and audience
- 🎯 **Real-time Generation** - Watch your presentation being created with live status updates
- 🔐 **Secure API Integration** - Server-side routes keep your API key safe
- 💎 **Custom Themes** - Use your custom Gamma themes automatically
- 📥 **Multiple Export Formats** - Download as PPTX

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **API**: Gamma API v1.0

## Prerequisites

- Node.js 18+ installed
- A Gamma Pro account or higher (for API access)
- Gamma API key

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Edit the `.env.local` file in the root directory and add your Gamma API key:

```bash
GAMMA_API_KEY=sk-gamma-your-api-key-here
```

Get your API key from [Gamma Settings → API Keys](https://gamma.app/settings/api).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

## Usage

### Step 1: Enter Markdown

- Paste your markdown content or upload a `.md` / `.txt` file
- Supports up to 400,000 characters
- Use `---` on its own line to manually create slide breaks

**Example Markdown:**

```markdown
# My Presentation Title

## Introduction
- Point 1
- Point 2

---

## Main Content
- Detail A
- Detail B

---

## Conclusion
Thank you!
```

### Step 2: Configure Options

- **Theme**: Select from your custom or standard Gamma themes
- **Number of Cards**: Choose between 5-20 slides
- **Dimensions**: Fluid, 16:9, or 4:3 aspect ratio
- **Tone** (optional): e.g., "professional, inspiring"
- **Audience** (optional): e.g., "business executives"

### Step 3: Generate

- Automatic generation starts
- Live progress updates every 10 seconds
- Takes 30-90 seconds typically

### Step 4: Results

- View your presentation URL
- Download PPTX file
- See credits used/remaining
- Create another presentation

## Project Structure

```
gamma-presentation-tool/
├── app/
│   ├── api/gamma/           # Server-side API routes
│   │   ├── themes/         # GET themes
│   │   ├── generate/       # POST create generation
│   │   └── status/[id]/    # GET check status
│   └── wizard/             # Wizard pages
│       ├── step1/          # Markdown input
│       ├── step2/          # Configuration
│       ├── step3/          # Generation + polling
│       └── step4/          # Results
├── components/
│   ├── wizard/             # Custom wizard components
│   └── ui/                 # ShadCN UI components
├── lib/
│   └── gamma/
│       └── types.ts        # TypeScript definitions
├── CLAUDE.md               # Full project documentation
└── .env.local              # Environment variables (add your API key here)
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com)
3. Add environment variable:
   - Name: `GAMMA_API_KEY`
   - Value: Your Gamma API key
4. Deploy!

### Other Platforms

Compatible with any Node.js hosting platform that supports Next.js 14.

## API Routes

All Gamma API calls go through server-side routes to keep your API key secure:

- `GET /api/gamma/themes` - Fetch available themes
- `POST /api/gamma/generate` - Create new presentation
- `GET /api/gamma/status/[id]` - Check generation status

## Troubleshooting

### API Key Errors (401)

- Verify your API key is correct in `.env.local`
- Ensure you have a Pro, Ultra, Teams, or Business Gamma plan
- Check that the key starts with `sk-gamma-`

### Generation Timeout

- Generations typically take 30-90 seconds
- If it times out after 5 minutes, try:
  - Reducing the number of cards
  - Shortening your content
  - Simplifying the markdown

### Theme Not Loading

- Make sure your API key is valid
- Check that you've created custom themes in Gamma UI
- Default to standard themes if custom ones aren't available

## Future Enhancements

- AI-powered content transformation
- Batch processing for multiple files
- Generation history with database
- Template library
- Advanced Gamma API parameter exposure

## Resources

- [Gamma API Documentation](https://developers.gamma.app/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [ShadCN UI Components](https://ui.shadcn.com)
- [CLAUDE.md](./CLAUDE.md) - Comprehensive technical documentation

## Support

For issues or questions:
- Check [CLAUDE.md](./CLAUDE.md) for technical details
- Visit [Gamma Help Center](https://help.gamma.app)
- Join [Gamma Community](https://community.gamma.app)

---

Built with ❤️ using Next.js, TypeScript, and the Gamma API
