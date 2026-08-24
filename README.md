# VoiceCart — Smart Shopping Assistant

A voice-powered shopping list manager with smart suggestions, natural language processing, and a modern dark-themed UI.

## Features

### 🎙️ Voice Input
- **Voice Command Recognition** — Tap the mic and speak naturally: "Add 2 bottles of milk", "Remove eggs", "Find cheese under 5 dollars"
- **Natural Language Processing** — Custom NLP engine understands varied phrasing: "I need bananas", "Buy some apples", "Grab eggs"
- **Multilingual Support** — Switch between 9 languages (English, Spanish, French, German, Hindi, Japanese, Chinese, Portuguese, Arabic)
- **Text Fallback** — Type commands directly if voice isn't available

### 💡 Smart Suggestions
- **Substitutes** — Adding milk? We suggest almond or oat milk alternatives
- **Complementary Items** — Added pasta? Marinara sauce is recommended
- **Seasonal Picks** — Products that are in season appear automatically
- **Popular Picks** — Common grocery items suggested on first load

### 📋 Shopping List Management
- **Add/Remove** via voice or text commands
- **Auto-Categorization** — Items grouped by Dairy, Produce, Bakery, etc.
- **Quantity Controls** — Set quantities by voice ("Add 3 bananas") or tap +/- buttons
- **Mark Complete** — Tap the checkbox to cross off items
- **Custom Items** — Say anything not in the database and it gets added as a custom item
- **Estimated Total** — Running price estimate shown at the top

### 🔍 Voice-Activated Search
- **Product Search** — "Find organic apples", "Search for cheese"
- **Price Filtering** — "Find toothpaste under 5 dollars"
- **Full-screen Results** — Beautiful grid layout with one-tap add

### 🎨 UI/UX
- **Dark Glassmorphic Design** — Modern aesthetic inspired by 21st.dev / Linear
- **Mobile-First** — Optimized for touch and mobile viewports
- **Smooth Animations** — Framer Motion transitions throughout
- **Real-time Feedback** — Toast notifications for every action

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS 4, Framer Motion |
| Icons | Lucide React |
| Voice | Web Speech API (native browser) |
| NLP | Custom rule-based engine |
| State | React Context + Hooks |

## Running Locally

```bash
git clone <repo-url>
cd voicecmd
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome** (best Web Speech API support).

## Deployment

Zero-config deployment on [Vercel](https://vercel.com):

1. Push to GitHub
2. Import repo in Vercel
3. Deploy — done!

## Design Decisions (200 words)

I built a custom rule-based NLP engine rather than integrating an external LLM API. This keeps the app fully client-side with zero latency, no API keys, and no usage costs. The parser handles intent detection (add/remove/search/clear), quantity extraction (numeric and word-based), item name cleaning, and price filtering — all through regex patterns and tokenization.

For the UI, I chose a dark glassmorphic aesthetic (inspired by 21st.dev and Linear) because it feels premium and modern, avoiding the generic "Bootstrap shopping app" look. Every interaction has smooth Framer Motion animations — items spring into the list, toasts slide in, and the search panel glides up from the bottom.

The voice layer uses the browser's native Web Speech API, which means instant recognition without network roundtrips. I added multilingual support (9 languages) by simply switching the recognition language code. For browsers that don't support the API, the text input serves as a seamless fallback.

State management uses React Context with refs to avoid stale closure issues in the speech recognition callbacks. Items are auto-categorized using a product database with 35+ items, each tagged with categories, substitutes, complementary products, and seasonal availability.
