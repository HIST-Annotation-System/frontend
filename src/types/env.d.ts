interface ImportMetaEnv {
  readonly VITE_UPLOAD_CONCURRENCY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
