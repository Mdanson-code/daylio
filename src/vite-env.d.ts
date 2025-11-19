/// <reference types="vite/client" />

interface ImportMetaEnv {
  // No environment variables needed - fully local app
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
