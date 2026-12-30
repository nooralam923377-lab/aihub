# Project memory

## Product intent & audience

- **AI HUB** — professional AI Super App, frontend-first, Vite + React.
- Ten core features: AI Chat, Image Generator, Photo Editor, Writer, Translator, PDF Assistant, Voice Assistant, Video Tools, More Tools catalog, Premium Subscription; plus dashboard, search, bottom nav, profile, settings, Free/Premium toggle.
- App interface is English-only by design; AI chat content is multilingual.
- Built for real AI integration via a central AI service layer.

## Brand personality & voice

- Premium, modern, polished AI product feel; avoid cookie-cutter layouts.
- Friendly, capable tone (e.g., time-aware dashboard greetings).

## Visual design & UX direction

- Light theme: **Mint Green + White** palette throughout — preserve on all changes.
- Mobile-first with bottom navigation; desktop should still look intentional.
- Rounded cards, soft shadows, smooth animations/transitions.
- Shared shell: header, screen wrapper, bottom nav; dashboard has greeting, filtering search, tool grid, Premium banner, stats, quick actions.
- Chat screen: typing indicators, suggested starter chips, globe-button language selector above the message box, detection badge, RTL-aware bubbles for Arabic, starter chips include one message per supported language.
- Image Generator: style picker + gallery with download. Photo Editor: real canvas filters (Vivid/Noir/Warm presets, sliders, "AI Enhance"). Translator: 15 languages with swap/copy/read-aloud.

## Decisions, constraints & rationale

- Multilingual chat: supports Bengali (natural modern Bangla), English, UAE/Dubai Arabic (Gulf-friendly), Japanese (polite です/ます). Selector offers Auto-detect + the 4 languages; manual override locks reply language. Auto-detect works by script detection (Bengali/Arabic/Japanese/Latin).
- Chat sends recent conversation history for context; replies respect user's message language.
- **Live AI provider now active:** a Groq API key (Llama 3.3 70B, strong in Bengali/Arabic/Japanese) is stored securely server-side (locked-down DB table, never exposed client-side). The chat serverless endpoint calls Groq as primary, with OpenAI/Gemini as automatic failover fallbacks. Language rules are enforced via model instructions.
- The key was pasted into chat, so user was advised to rotate it; a rotated key should be swapped into the same secure server-side store.
- Endpoint verification: deployment and key storage confirmed; a live in-browser chat test (e.g., Bengali/Arabic message) still pending user confirmation. Demo engine remains as fallback path.
- Build frontend-only otherwise; one central `aiService` module so future providers need no per-screen refactoring.
- Photo editing is genuinely functional locally (canvas filters), not mocked.
- Premium/Free toggle is in-app state only (no payments).
- File organization: `src/types`, app store, central AI service, shared UI components/shell, one module per feature screen.

## Open questions & assumptions

- User confirmation that live chat replies work end-to-end in the browser (Bengali/Arabic test pending).
- Whether the pasted Groq key will be rotated; if so, swap into secure server store only.
- RTL handling: Arabic alignment done in chat bubbles; other screens stay English-only for now.
- Demo/simulated output quality (image, video, PDF, voice) to revisit now that chat is live on a real provider.
- Auth, persistence, and real subscription payments not implemented; settings/profile toggles are local state only.