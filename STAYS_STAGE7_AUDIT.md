# STAYS — Stage 7 project preparation audit

## Existing foundation
- React 19 + Vite 8
- React Router DOM 7
- Google OAuth client integration via `@react-oauth/google`
- Existing pages: Home, Property Details, Account Login
- Existing components: Navbar, SearchBar, PropertyCard
- Existing property data and image assets

## Current routes
- `/` — Home
- `/property/:id` — Property details
- `/reserve-login` — Google sign-in before reservation

## Preparation notes
- Source files and `package-lock.json` are preserved.
- `node_modules`, `dist`, and the original `.env` are intentionally excluded from this clean handoff.
- Use `.env.example` as a template; add your real Google client ID locally and never commit secrets.
- The current source does not yet include a booking-confirmation/receipt route or a persistent booking backend.
- The supplied archive's bundled dependencies could not run in this Linux environment: Vite/Rolldown native optional binding was missing, and the bundled ESLint executable lacked execute permission. Reinstall dependencies from the lockfile in the target environment before build/lint checks.

## Next implementation priorities
1. Rebrand existing Airbnb-named assets/UI to STAYS while preserving working behavior.
2. Implement the approved booking summary and reservation state flow.
3. Add booking confirmation and the approved green receipt layout.
4. Connect persisted booking records, unique references, and QR receipt URLs.

This audit is informational; no application source code was changed during Stage 7 preparation.
