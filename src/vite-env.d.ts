/// <reference types="vite/client" />

// Variáveis VITE_* são públicas: vão para o bundle. Opcionais porque podem faltar no ambiente de build.
interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_ADMIN_EMAIL?: string;
}
