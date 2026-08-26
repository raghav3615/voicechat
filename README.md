# VoiceCart — Smart Shopping Assistant

A voice-powered shopping list manager with smart suggestions, natural language processing, and a modern dark-themed UI.

## Features

### Voice Input
- **Voice Command Recognition** — Tap the mic and speak naturally: "Add 2 bottles of milk", "Remove eggs", "Find cheese under 5 dollars"
- **Natural Language Processing** — Custom NLP engine understands varied phrasing: "I need bananas", "Buy some apples", "Grab eggs"
- **Multilingual Support** — Switch between 9 languages (English, Spanish, French, German, Hindi, Japanese, Chinese, Portuguese, Arabic)
- **Text Fallback** — Type commands directly if voice isn't available
- **Voice Commands** — "Undo", "Redo", "Check eggs", "Clear list"

### Smart Suggestions
- **Substitutes** — Adding milk? We suggest almond or oat milk alternatives
- **Complementary Items** — Added pasta? Marinara sauce is recommended
- **Seasonal Picks** — Products that are in season appear automatically
- **Popular Picks** — Common grocery items suggested on first load
- **History-Based** — Frequently bought items suggested based on your purchase history

### Shopping List Management
- **Add/Remove** via voice or text commands
- **Auto-Categorization** — Items grouped by Dairy, Produce, Bakery, etc.
- **Quantity Controls** — Set quantities by voice ("Add 3 bananas") or tap +/- buttons
- **Mark Complete** — Tap the checkbox to cross off items
- **Custom Items** — Say anything not in the database and it gets added as a custom item
- **Estimated Total** — Running price estimate shown at the top
- **Smart Sorting** — Sort by category, price (low/high), alphabetical, or recently added

### Multiple Lists
- **Create Lists** — Create separate lists for different occasions (Groceries, Party, BBQ)
- **Switch Lists** — Easily switch between your lists
- **List Management** — Rename and delete lists as needed

### Budget Tracking
- **Set Budget** — Set a spending limit for your shopping trip
- **Visual Progress** — See how much you've spent vs. your budget
- **Over-Budget Alerts** — Get warned when you exceed your budget

### Templates
- **Pre-made Lists** — Quick-start with templates like BBQ Party, Weekly Breakfast, Healthy Meal Prep
- **One-Tap Apply** — Add all items from a template with one tap
- **Customizable** — Use templates as a starting point and modify as needed

### Voice-Activated Search
- **Product Search** — "Find organic apples", "Search for cheese"
- **Price Filtering** — "Find toothpaste under 5 dollars"
- **Full-screen Results** — Beautiful grid layout with one-tap add

### Share & Export
- **Copy to Clipboard** — Share your list as formatted text
- **Export as JSON** — Machine-readable format for data portability
- **Export as CSV** — Import into spreadsheets
- **Download Files** — Save your list as a file

### Undo/Redo
- **Undo Actions** — Press Ctrl+Z or say "Undo" to revert changes
- **Redo Actions** — Press Ctrl+Y or say "Redo" to reapply changes
- **Full History** — Up to 50 actions in undo history

### Batch Operations
- **Selection Mode** — Select multiple items at once
- **Bulk Delete** — Delete multiple selected items
- **Bulk Complete** — Mark multiple items as complete
- **Select All/Deselect** — Quick selection controls

### Analytics
- **Spending Overview** — See total estimated spending
- **Top Items** — View your most frequently purchased items
- **Category Breakdown** — See spending by category with visual charts

### UI/UX
- **Dark Glassmorphic Design** — Modern aesthetic inspired by 21st.dev / Linear
- **Light Mode** — Full light theme support with system preference detection
- **Mobile-First** — Optimized for touch and mobile viewports
- **Smooth Animations** — Framer Motion transitions throughout
- **Real-time Feedback** — Toast notifications for every action
- **Onboarding** — Guided tutorial for first-time users
- **Keyboard Shortcuts** — Power user features for desktop

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo last action |
| `Ctrl+Y` | Redo last action |
| `Ctrl+A` | Select all items |
| `Delete` | Delete selected items |
| `Escape` | Close panel / Exit selection |
| `/` | Focus search input |
| `Ctrl+Shift+C` | Clear completed items |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS 4, Framer Motion |
| Icons | Lucide React |
| Voice | Web Speech API (native browser) |
| NLP | Custom rule-based engine |
| State | React Context + Hooks |
| PWA | Web App Manifest |

## Running Locally

```bash
git clone <repo-url>
cd voicecmd
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome** (best Web Speech API support).

## Design Decisions

I built a custom rule-based NLP engine rather than integrating an external LLM API. This keeps the app fully client-side with zero latency, no API keys, and no usage costs. The parser handles intent detection (add/remove/search/clear/undo/redo/toggle), quantity extraction (numeric and word-based), item name cleaning, and price filtering — all through regex patterns and tokenization.

For the UI, I chose a dark glassmorphic aesthetic (inspired by 21st.dev and Linear) because it feels premium and modern, avoiding the generic "Bootstrap shopping app" look. Every interaction has smooth Framer Motion animations — items spring into the list, toasts slide in, and the search panel glides up from the bottom.

The voice layer uses the browser's native Web Speech API, which means instant recognition without network roundtrips. I added multilingual support (9 languages) by simply switching the recognition language code. For browsers that don't support the API, the text input serves as a seamless fallback.

State management uses React Context with refs to avoid stale closure issues in the speech recognition callbacks. Items are auto-categorized using a product database with 40+ items, each tagged with categories, substitutes, complementary products, and seasonal availability.

## New Features Added

### v1.1.0 Updates
- **Multiple Lists** — Create and switch between different shopping lists
- **Budget Tracking** — Set spending limits with visual progress indicators
- **Templates** — Pre-made lists for common scenarios (BBQ, Breakfast, etc.)
- **Analytics** — View spending insights and purchase history
- **Undo/Redo** — Full history tracking with keyboard shortcuts
- **Batch Selection** — Select and manage multiple items at once
- **Smart Sorting** — Sort items by category, price, alphabetical, or recency
- **Export Options** — Copy to clipboard, download as JSON/CSV/TXT
- **Dark/Light Themes** — Full theme support with system preference detection
- **Onboarding** — Guided tutorial for new users
- **PWA Support** — Installable as a Progressive Web App
- **Enhanced NLP** — Support for undo, redo, and toggle commands
