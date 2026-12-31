# Qypulse

> **Algorithmic Trading Software** — A Daughter Company of Reverie Synaptic Pulse (RSP)

Qypulse is a React + Vite + Tailwind CSS web application presenting non-custodial algorithmic trading software, an interactive XAU/USD market chart backed by public Binance market streams, strategy yield simulation calculators, governance and legal disclosures, and a Formspree-powered contact workflow.

---

## Architecture

The authoritative production website lives in `client/`.

```text
Qypulse/
├── client/                        # Production Frontend (React 18 + Vite 5 + Tailwind CSS 3)
│   ├── index.html                 # Vite HTML entry point
│   ├── vite.config.js             # Vite build and dev server config (port 3000)
│   ├── tailwind.config.js         # Tailwind theme configuration
│   ├── postcss.config.js          # PostCSS configuration
│   ├── package.json               # Client dependencies and scripts
│   ├── public/                    # Public static assets
│   │   ├── qypulse-favicon.png
│   │   ├── qypulse-logo.png
│   │   ├── qypulse-logo-icon.png
│   │   └── qypulse-logo-text-mask.png
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Client-side router and layout shell
│       ├── index.css              # Design system (light theme, liquid glass, typography)
│       ├── context/
│       │   └── ThemeContext.jsx   # Locks primary light theme
│       ├── utils/
│       │   └── api.js             # Formspree submission helper (contact + newsletter)
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── QypulseLogo.jsx
│       │   ├── InteractiveQuantCore.jsx
│       │   ├── LaunchCountdown.jsx
│       │   ├── LiveTradingGraph.jsx
│       │   ├── LegalLayout.jsx
│       │   ├── Reveal.jsx
│       │   ├── TradingLoadingScreen.jsx
│       │   └── WhatsAppButton.jsx
│       └── pages/
│           ├── HomePage.jsx
│           ├── AlgoTradingPage.jsx
│           ├── ContactPage.jsx
│           ├── PrivacyPolicyPage.jsx
│           ├── CookiePolicyPage.jsx
│           ├── TermsPage.jsx
│           ├── RiskDisclosurePage.jsx
│           └── TradingDisclaimerPage.jsx
├── package.json                   # Root convenience scripts
└── README.md
```

---

## Active Routes

| Path | Component | Purpose |
| --- | --- | --- |
| `/` | `HomePage` | Hero 3D visual, launch countdown, live XAU/USD chart, discipline pillars, and yield calculator |
| `/algorithmic-trading-solutions` | `AlgoTradingPage` | Algorithmic trading architecture and performance simulator |
| `/contact` | `ContactPage` | Formspree contact inquiry form and official channels |
| `/privacy-policy` | `PrivacyPolicyPage` | Data protection and privacy disclosures |
| `/cookie-policy` | `CookiePolicyPage` | Browser storage disclosures and local preference controls |
| `/terms-and-conditions` (`/terms-of-service`) | `TermsPage` | Website terms of use |
| `/risk-disclosure` | `RiskDisclosurePage` | Market, leverage, simulation, and technical risk disclosures |
| `/trading-disclaimer` | `TradingDisclaimerPage` | Software-only purpose and non-advisory disclaimer |

---

## External Integrations

- **Form submissions:** Contact inquiries and newsletter subscriptions submit directly to Formspree (`https://formspree.io/f/xjyrjwvd`) via `client/src/utils/api.js`. No local backend server is required.
- **Public market chart data:** `LiveTradingGraph.jsx` connects directly from the browser to public read-only Binance REST (`data-api.binance.vision`, `api.binance.com`) and WebSocket (`wss://data-stream.binance.vision/ws`, `wss://stream.binance.com:9443/ws`) endpoints.
- **Typography:** Google Fonts (`Fraunces`, `Allura`, `Inter`) and CDNFonts (`Waldorf Astoria`).

---

## Scripts

From the repository root (requires Node.js 18+ and npm):

```bash
npm run install:client   # Install client dependencies
npm run dev              # Start Vite dev server at http://localhost:3000
npm run build            # Build production bundle into client/dist
npm run preview          # Preview the production build locally
```

---

## Relationship & Contact

- **Brand:** Qypulse — A Daughter Company of Reverie Synaptic Pulse (RSP)
- **Email:** `admin@reveriesynapticpulse.com`
- **WhatsApp:** `+91 93637 05613`
- **Operating Model:** 100% non-custodial software (does not accept client deposits or collect brokerage API credentials on this website)
