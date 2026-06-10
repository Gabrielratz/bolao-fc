export function queryString(obj, options) {
  const query = { ...obj }

  // pega os parâmetros extras passados no helper
  const hash = options.hash || {}

  Object.keys(hash).forEach(key => {
    query[key] = hash[key]
  })

  // remove valores vazios/null/undefined
  const filtered = Object.entries(query).filter(([_, value]) => {
    return value !== undefined && value !== null && value !== ''
  })

  // monta a query string
  return filtered
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
}