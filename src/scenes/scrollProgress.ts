export interface ScrollProgressSource {
  getCurrent(): number
  subscribe(listener: () => void): () => void
}
