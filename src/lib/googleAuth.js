const configuredGoogleClientId =
  import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

export const googleClientId =
  configuredGoogleClientId &&
  configuredGoogleClientId !== "your-google-oauth-web-client-id"
    ? configuredGoogleClientId
    : "637149971438-3aumdji9q07m2f54uan00dgcfprh2mds.apps.googleusercontent.com";
