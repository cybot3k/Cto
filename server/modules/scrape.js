const fetch = require('node-fetch')
const cheerio = require('cheerio')

const DEFAULT_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36 DifflyBot/0.1'

function normalizeUrl(url) {
  try {
    const u = new URL(url)
    if (!u.protocol) u.protocol = 'https:'
    return u.toString()
  } catch (_) {
    if (!/^https?:\/\//i.test(url)) return `https://${url}`
    return url
  }
}

async function fetchHtml(url) {
  const target = normalizeUrl(url)
  const res = await fetch(target, { headers: { 'user-agent': DEFAULT_UA, accept: 'text/html' }, redirect: 'follow', timeout: 20000 })
  const html = await res.text()
  return html
}

function extractText(html) {
  const $ = cheerio.load(html)
  $('script, style, noscript').remove()

  const title = $('title').first().text().trim()
  const metaDescription = $('meta[name="description"]').attr('content') || ''

  // Try to focus on key content regions
  const hero = $('h1, h2').map((_, el) => $(el).text()).get().join('\n')
  const buttons = $('a, button').map((_, el) => $(el).text()).get().join(' ')
  const pricing = $('[class*="price" i], :contains("$"), :contains("pricing")').map((_, el) => $(el).text()).get().join('\n')

  const bodyText = $('body').text()
  const text = [title, metaDescription, hero, buttons, pricing, bodyText].join('\n')
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim()
  return { title, metaDescription, text }
}

async function scrapeSite(url) {
  const html = await fetchHtml(url)
  const extracted = extractText(html)
  return extracted
}

module.exports = { scrapeSite }
