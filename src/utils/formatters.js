

export function formatYear(dateStr) {
  if (!dateStr) return 'N/A'
  return dateStr.slice(0, 4)
}

export function formatRating(vote) {
  if (!vote) return 'N/A'
  return vote.toFixed(1)
}

export function formatRuntime(minutes) {
  if (!minutes) return null
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}
