# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Vercel deployment

1. Import this GitHub repository in Vercel.
2. Vercel detects Vite automatically. Keep the build command as `npm run build` and the output directory as `dist`.
3. Add these Environment Variables in Vercel:
   - `VITE_GOOGLE_CLIENT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy the project.
5. Add the generated Vercel domain to:
   - Google Cloud Console: Authorized JavaScript origins
   - Supabase Auth: URL configuration / Redirect URLs
   - The Google OAuth client can remain a Web application client.

## Google sign-in fallback

The app includes the existing Google Web OAuth client ID as a build fallback. Set
`VITE_GOOGLE_CLIENT_ID` in Vercel to override it, and add every deployed origin
(for example `https://your-project.vercel.app`) to the OAuth client's Authorized
JavaScript origins in Google Cloud Console.
