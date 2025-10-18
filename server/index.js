require('dotenv').config()
const path = require('path')
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')

const { scrapeSite } = require('./modules/scrape')
const { analyzeDiff } = require('./modules/analyze')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(bodyParser.json({ limit: '2mb' }))

app.get('/health', (req, res) => res.json({ ok: true }))

app.post('/api/analyze', async (req, res) => {
  try {
    const { productUrl, competitors } = req.body || {}
    if (!productUrl) return res.status(400).json({ error: 'productUrl is required' })
    const comps = Array.isArray(competitors) ? competitors.slice(0, 3) : []

    const urls = [productUrl, ...comps]

    // Fetch all texts in parallel
    const results = await Promise.allSettled(urls.map(u => scrapeSite(u)))

    const scraped = results.map((r, i) => ({
      url: urls[i],
      ok: r.status === 'fulfilled',
      text: r.status === 'fulfilled' ? r.value.text : '',
      title: r.status === 'fulfilled' ? r.value.title : '',
      metaDescription: r.status === 'fulfilled' ? r.value.metaDescription : ''
    }))

    const product = scraped[0]
    const compDocs = scraped.slice(1)

    const analysis = await analyzeDiff(product, compDocs)

    res.json(analysis)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Internal error' })
  }
})

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', 'dist')
  app.use(express.static(distPath))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

app.listen(PORT, () => console.log(`Diffly server listening on :${PORT}`))
