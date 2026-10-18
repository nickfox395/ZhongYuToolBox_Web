/** Keep internal progress accurate; round only the label shared by all clients. */
export function formatProgress(percent: number): string {
  return `${(Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0).toFixed(1)}%`
}
