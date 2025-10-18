const crypto = require('crypto')

const STOPWORDS = new Set(`a an and the for of to in on with without at by from as is are was were be been being or nor but so if then thus also very just this that these those you your we they it their our ours us them its into over under about after before again more most less least few fewest many much such own same too can cannot could should would might may will shall do does did doing done have has had having not only even ever every each either neither both some any all no none one two three four five six seven eight nine ten per`.split(/\s+/))

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^a-z0-9$\s\-\.]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function topKeywords(text, limit = 25) {
  const tokens = tokenize(text)
  const freq = new Map()
  for (const t of tokens) {
    if (STOPWORDS.has(t)) continue
    if (t.length <= 2 && !t.startsWith('$')) continue
    freq.set(t, (freq.get(t) || 0) + 1)
  }
  const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1])
  return sorted.slice(0, limit)
}

function jaccard(a, b) {
  const A = new Set(a)
  const B = new Set(b)
  const inter = new Set([...A].filter(x => B.has(x)))
  const union = new Set([...A, ...B])
  return union.size ? inter.size / union.size : 0
}

function extractPricing(text) {
  const m = [...(text || '').matchAll(/\$\s?([0-9]{1,4})(?:\.(\d{2}))?\s?(?:per|\/)?\s?(?:mo|month|yr|year|user)?/gi)]
  const prices = m.map(m => parseFloat(m[1]))
  const summary = prices.length ? `Detected ${prices.length} price point(s), e.g. $${prices.slice(0,3).join(', $')}.` : 'No clear pricing found.'
  return { prices, summary }
}

function toneFromText(text) {
  const t = (text || '').toLowerCase()
  const exclaim = (t.match(/!/g) || []).length
  const technical = (t.match(/api|sdk|developer|docs|integration|cli|latency|scalable|throughput|pipeline|deploy/g) || []).length
  const friendly = (t.match(/easy|simple|friendly|beautiful|delight|love|enjoy|clean|intuitive/g) || []).length
  const salesy = (t.match(/limited|boost|increase|guarantee|instant|amazing|best|free/g) || []).length
  const secure = (t.match(/secure|privacy|encrypt|compliance|gdpr|hipaa/g) || []).length
  const productivity = (t.match(/productivity|workflow|automation|save time|faster/g) || []).length

  let tones = []
  if (technical) tones.push('technical')
  if (friendly) tones.push('friendly')
  if (salesy) tones.push('salesy')
  if (secure) tones.push('security-focused')
  if (productivity) tones.push('productivity-oriented')
  if (exclaim > 3) tones.push('energetic')
  if (!tones.length) tones.push('neutral')
  return tones.slice(0,2).join(', ')
}

function makeRepositioningIdeas(productKeywords, competitorKeywords) {
  const productTop = productKeywords.slice(0, 6).map(([k]) => k)
  const compSet = new Set(competitorKeywords.flat().map(([k]) => k))
  const uniques = productTop.filter(k => !compSet.has(k)).slice(0, 3)
  const ideas = []
  if (uniques.length) {
    ideas.push(`Lean into owning “${uniques[0]}”${uniques[1] ? ` and “${uniques[1]}”` : ''} across your hero and H2s.`)
  }
  ideas.push('Replace generic claims with specific proof points (metrics, customer logos, or benchmarks).')
  ideas.push('Add a pricing anchor that highlights value vs. competitors without racing to the bottom.')
  ideas.push('Clarify your ideal customer and primary job-to-be-done in the first 10 words above the fold.')
  return ideas.slice(0, 4)
}

function makeUSPs(productKeywords, competitorKeywords) {
  const compAll = new Map()
  for (const kv of competitorKeywords.flat()) {
    const [k, v] = kv
    compAll.set(k, (compAll.get(k) || 0) + v)
  }
  const usps = []
  for (const [k, v] of productKeywords) {
    const diff = v - (compAll.get(k) || 0)
    if (diff > 0) usps.push(k)
  }
  return usps.slice(0, 12).map(k => `Own “${k}” as a core narrative pillar.`)
}

function domainFromUrl(u) {
  try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u }
}

function buildCharts(productKw, compKwList, overlaps) {
  const labels = [...new Set([
    ...productKw.slice(0,8).map(([k]) => k),
    ...compKwList.flat().slice(0,4).map(([k]) => k)
  ])].slice(0,10)

  function toVector(kv) {
    const map = new Map(kv)
    return labels.map(l => map.get(l) ? Math.min(1, map.get(l) / (kv[0]?.[1] || 1)) : 0)
  }

  const datasets = [
    { label: 'Product', data: toVector(productKw), backgroundColor: 'rgba(14,165,255,0.25)', borderColor: 'rgba(14,165,255,0.8)' },
  ]

  compKwList.forEach((kv, i) => {
    const hue = (i * 80 + 200) % 360
    datasets.push({ label: `Competitor ${i+1}`, data: toVector(kv), backgroundColor: `hsla(${hue}, 85%, 55%, 0.2)`, borderColor: `hsla(${hue}, 85%, 55%, 0.8)` })
  })

  const overlapBar = {
    labels: overlaps.map(o => domainFromUrl(o.url)),
    datasets: [
      { label: 'Overlap %', data: overlaps.map(o => Math.round(o.overlap * 100)), backgroundColor: 'rgba(14,165,255,0.35)' }
    ]
  }

  return { keywordRadar: { labels, datasets }, overlapBar }
}

async function analyzeDiff(product, competitors) {
  const productKw = topKeywords(product.text, 40)
  const compKwList = competitors.map(c => topKeywords(c.text, 40))

  const overlaps = compKwList.map((kv, i) => ({
    url: competitors[i].url,
    overlap: jaccard(productKw.map(([k]) => k), kv.map(([k]) => k))
  }))

  const avgOverlap = overlaps.length ? overlaps.reduce((s, o) => s + o.overlap, 0) / overlaps.length : 0
  const differentiationScore = Math.max(5, Math.min(98, 100 - Math.round(avgOverlap * 100)))

  const productPricing = extractPricing(product.text)
  const compPricing = competitors.map(c => ({ url: c.url, ...extractPricing(c.text) }))

  const tone = toneFromText(product.text)
  const compTones = competitors.map(c => ({ url: c.url, tone: toneFromText(c.text) }))

  const usps = makeUSPs(productKw, compKwList)
  const repositioning = makeRepositioningIdeas(productKw, compKwList)

  const charts = buildCharts(productKw, compKwList, overlaps)

  const output = {
    id: crypto.randomUUID(),
    productUrl: product.url || '',
    competitors: competitors.map(c => c.url),
    differentiationScore,
    overlapPercentage: Math.round(avgOverlap * 100),
    uniqueSellingPoints: usps,
    suggestedRepositioningIdeas: repositioning,
    toneAnalysis: { productTone: tone, competitorTones: compTones },
    pricingComparison: {
      product: { pricePoints: productPricing.prices, summary: productPricing.summary },
      competitors: compPricing.map(c => ({ url: c.url, pricePoints: c.prices, summary: c.summary })),
      summary: compPricing.length ? `Your detected pricing sits ${productPricing.prices.length ? 'at' : 'around'} ${productPricing.prices[0] ? `$${productPricing.prices[0]}` : 'an unlisted price'} vs. competitors like ${compPricing[0]?.url ? domainFromUrl(compPricing[0].url) : 'others'}.` : productPricing.summary
    },
    keywordOverlap: {
      productTopKeywords: productKw.slice(0, 12).map(([k]) => k),
      competitorTopKeywords: competitors.map((c, i) => ({ url: c.url, topKeywords: compKwList[i].slice(0, 12).map(([k]) => k) }))
    },
    charts
  }

  return output
}

module.exports = { analyzeDiff }
