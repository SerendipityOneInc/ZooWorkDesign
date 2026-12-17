// Vite emits entry and lazy chunks under assets/. Resolve against the chunk
// so direct visits to components/ and get-started/ use the same site root.
export function previewBase() {
  return import.meta.env.BASE_URL === './' ? new URL('../', new URL(import.meta.url)).pathname : import.meta.env.BASE_URL
}

/** Public demo media must follow the catalog's deployment path, including on project Pages. */
export function previewAsset(path: string) {
  return `${previewBase()}${path.replace(/^\/+/, '')}`
}
