# BloomBiz

Marketing site, login and registration for BloomBiz, a business networking ecosystem.
React 18, TypeScript, Tailwind CSS 3, Vite.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, then production build to dist/
```

## Structure

```
src/
  components/
    sections/   Navbar, Hero, Problem, Capabilities, HowItWorks, BloomAI,
                Categories, RegistrationPaths, CallToAction, Footer
    ui/         Button, Container, Field, Icon, Logo, Reveal, SectionHeading
    NetworkViz.tsx   Hero network graphic (SVG, deterministic layout)
    AuthLayout.tsx   Shared layout for login and registration
  data/content.ts    All copy and sample data, in one place
  pages/             HomePage, LoginPage, RegisterPage
  lib/               router (hash-based), validation, cn
  hooks/             useInView
```

## Design tokens

Colours live in `tailwind.config.ts`: `emerald-deep` #092D2A, `navy` #101C2C,
`ivory` #F6F4EC, `gold` #C6A66A, `emerald` #167C67.
Type: Newsreader (display) and Hanken Grotesk (text), loaded from Google Fonts in `index.html`.

## Notes

- Routes: `#/`, `#/login`, `#/register` (`?type=provider` preselects a service provider).
- Login and registration validate client-side and show a demo confirmation.
  Replace the `setTimeout` in each page's `onSubmit` with your API call.
- Accessible by default: skip link, labelled form fields with inline errors, keyboard
  tabs, visible focus, and `prefers-reduced-motion` support.
- No pricing, trials, offers or subscriptions appear anywhere.
