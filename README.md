# UrChecker Customer App

Expo + React Native + TypeScript customer mobile app implementing all **37 wireframe screens** with the electric-blue UrChecker visual identity and Mr. Checker character.

## Run

```bash
cd Urchecker-Frontend
npm install
npx expo start
```

Then press `i` (iOS simulator), `a` (Android), or scan the QR code with Expo Go.

## Typecheck

```bash
npm run typecheck
```

## Development authentication

Live OTP is not configured. When `EXPO_PUBLIC_USE_MOCK_API=true` (the default), sign-in and request verification use an isolated development mock. The mock code is documented in `src/constants/config.ts` and must not be treated as production authentication.

## First-run flow

Splash → Why checks matter → How UrChecker works → Building stage → Home. Returning users skip onboarding. Guests can explore Home, Ask, University guides and lessons without signing in.

## Architecture

- `app/` — Expo Router screens (onboarding, tabs, lessons, diagnosis, requests, chat, courses, profile flows)
- `src/components/` — shared UI (Mr. Checker, speech bubbles, buttons, cards)
- `src/store/` — Zustand stores with AsyncStorage persistence
- `src/mocks/` — stage lessons, requests, university, chat
- `src/services/` — mock-ready API layer (auth, AI, media, notifications)
- `src/theme/` — electric-blue design tokens
- `assets/wireframes/` — PDF page exports used as visual source of truth

## Navigation map

1. Onboarding (first open): Splash → Why checks → How it works → Building stage
2. Tabs: Home · Requests · Ask · University · Profile
3. Nested flows: lessons, diagnosis paths, request form/OTP/quote/report, chat, callbacks, courses/quiz/certificate/PDF, buildings, settings, support, partner
