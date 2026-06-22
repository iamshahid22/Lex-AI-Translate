# 🌐 Lex AI Translator

Lex AI Translator is a premium, real-time, responsive web application for language translation. It supports translation across 70+ languages with auto-detection capability, features a sleek glassmorphic UI, local storage translation history, and handles light/dark themes.

The app uses **Google Translate's client API** (with a fallback to **MyMemory API**) to provide free, keyless, and highly reliable translation services out-of-the-box.

---

## ✨ Features

- **⚡ Real-time Translation:** Translates text dynamically as you type (debounced to optimize performance and prevent API rate-limiting).
- **🤖 Smart Auto-Detection:** Automatically detects the source language and displays the detected language name to the user.
- **📚 Translation History:** Saves your recent translations locally via `localStorage` with a timestamp and a toggleable panel where you can browse, reuse, or delete items.
- **🌓 Dark & Light Modes:** Sleek theme customization that respects system preferences and remembers user choices.
- **🔄 Swap & Copy Utilities:** One-click language swapping, and copying utilities for both source and translated texts.
- **🎨 Premium UX/UI:** Beautiful glassmorphism UI built with Tailwind CSS, customized typography, smooth transitions, micro-animations, and responsive layout for mobile and desktop screens.
- **🔑 Zero Config/Keyless:** No API keys required; works instantly without setup!

---

## 🛠️ Technology Stack

- **Framework:** [Next.js](https://nextjs.org/) (React 19 & Next.js App Router)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **State & Logic:** React Hooks (useState, useCallback, useEffect, useRef)
- **Language & Formatting:** TypeScript
- **APIs:** Google Translate Client API & MyMemory Translate API

---

## 📂 Project Structure

```
lex-ai-translator/
├── public/                 # Static assets
└── src/
    ├── app/
    │   ├── globals.css     # Custom animations, scrollbars, utility styles
    │   ├── layout.tsx      # Main layout & SEO metadata
    │   └── page.tsx        # Main Translator page & layout controller
    ├── components/
    │   ├── Header.tsx      # Application branding, Theme & GitHub links
    │   ├── LanguageSelector.tsx # Searchable drop-down language picker
    │   └── HistoryPanel.tsx     # Slide-out history sidebar
    ├── hooks/
    │   ├── useDebounce.ts           # Debounce input handler
    │   ├── useTheme.ts              # Theme switcher state & toggle
    │   └── useTranslationHistory.ts # Local Storage CRUD hook for history
    ├── lib/
    │   ├── languages.ts  # Supported languages (70+) & utility helpers
    │   └── translate.ts  # Translation engine & fallbacks
    └── types/
        └── index.ts      # Core TypeScript type definitions
```

---

## 🚀 Getting Started

To run the project locally on your machine, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/iamshahid22/Lex-AI-Translate.git
cd lex-ai-translator
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### 4. Build for production
```bash
npm run build
npm start
```

---

## ☁️ Deployment

The application is fully optimized for static exporting and serverless functions, making it a perfect fit for **Vercel** or **Netlify**.

### Deploy to Vercel (Recommended)
Because the app requires **zero configuration and no API keys**, you can deploy it in one click:
1. Push this project to your GitHub repository.
2. Sign in to [Vercel](https://vercel.com).
3. Click **New Project** and import your repository.
4. Click **Deploy**. Vercel will automatically compile the Next.js app and provide a live URL!

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](file:///c:/Users/shahi/.gemini/antigravity/scratch/lex-ai-translator/LICENSE) file for details.
