import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()
  const [productUrl, setProductUrl] = useState('')
  const [compUrls, setCompUrls] = useState(['', '', ''])
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  const handleCompUrlChange = (i, v) => {
    const next = [...compUrls]
    next[i] = v
    setCompUrls(next)
  }

  async function runAnalysis(e) {
    e.preventDefault()
    const competitors = compUrls.filter(Boolean)
    if (!productUrl) return

    setLoading(true)
    setStatus('Fetching websites…')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productUrl, competitors })
      })
      if (!res.ok) throw new Error('Failed to analyze')
      setStatus('Crunching language and tone…')
      const data = await res.json()

      // Persist for results page
      localStorage.setItem('diffly-last-report', JSON.stringify(data))
      setStatus('Preparing report…')
      setTimeout(() => {
        navigate('/results')
      }, 400)
    } catch (err) {
      console.error(err)
      alert('Something went wrong. Please check the URLs and try again.')
    } finally {
      setLoading(false)
      setStatus('')
    }
  }

  return (
    <div>
      <header className="container nav">
        <div className="brand">
          <div className="brand-logo">Δ</div>
          <div>Diffly</div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <a className="cta secondary" href="#pricing">Pricing</a>
          <a className="cta" href="#form">Run Free Analysis</a>
        </div>
      </header>

      <main>
        <section className="container hero">
          <span className="badge">AI-Powered • Founder-Friendly</span>
          <h1>Instantly reveal how your product stands out</h1>
          <p>Diffly analyzes your site and up to three competitors to deliver a clear differentiation report with overlap, tone, keywords, and pricing insights.</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <a className="cta" href="#form">Run Free Analysis</a>
            <a className="cta secondary" href="#how">How it works</a>
          </div>
          <div className="separator" />
          <div className="grid grid-3">
            <div className="card">
              <div className="badge-pill">1</div>
              <h3>Enter URLs</h3>
              <p className="small">Paste your product and up to 3 competitors.</p>
            </div>
            <div className="card">
              <div className="badge-pill">2</div>
              <h3>AI analysis</h3>
              <p className="small">We extract content, keywords, tone, and pricing.</p>
            </div>
            <div className="card">
              <div className="badge-pill">3</div>
              <h3>View report</h3>
              <p className="small">Get differentiation score, overlap, and ideas.</p>
            </div>
          </div>
        </section>

        <section id="how" className="section container">
          <h2>How it works</h2>
          <p className="lead">Paste URLs → AI analysis → View differentiation report. Optimized for speed and clarity.</p>
          <div className="grid grid-3">
            <div className="card shadow-soft">
              <h3>Competitor overlap graph</h3>
              <p className="small">See how much your messaging overlaps with competitors at a glance.</p>
            </div>
            <div className="card shadow-soft">
              <h3>Tone & keyword analyzer</h3>
              <p className="small">Understand how you sound vs. the market and which terms you own.</p>
            </div>
            <div className="card shadow-soft">
              <h3>Pricing comparison</h3>
              <p className="small">Spot pricing gaps and positioning opportunities.</p>
            </div>
          </div>
        </section>

        <section className="section container">
          <h2>Why founders use Diffly</h2>
          <div className="grid grid-3">
            <div className="card"><strong>Clarity fast.</strong><p className="small">No more guessing. Get a crisp read on differentiation.</p></div>
            <div className="card"><strong>Better positioning.</strong><p className="small">Unlock ideas to stand out with confidence.</p></div>
            <div className="card"><strong>Actionable outputs.</strong><p className="small">Export a PDF report to share with teams and investors.</p></div>
          </div>
        </section>

        <section className="section container">
          <h2>What founders say</h2>
          <div className="grid grid-3">
            <div className="card">
              <p>“We found a sharper angle in 15 minutes. The report became our launch doc.”</p>
              <div className="small">— Maya, Indie SaaS Founder</div>
            </div>
            <div className="card">
              <p>“Clear, specific, and fast. Diffly nailed what made us different from the big guys.”</p>
              <div className="small">— Daniel, Growth Lead</div>
            </div>
            <div className="card">
              <p>“Investors loved the PDF. It showed real market context instead of fluff.”</p>
              <div className="small">— Priya, Seed-Stage CEO</div>
            </div>
          </div>
        </section>

        <section className="section container" id="pricing">
          <h2>Simple pricing</h2>
          <p className="lead">Start with a free analysis. Upgrade for advanced insights.</p>
          <div className="grid grid-3">
            <div className="card">
              <h3>Free</h3>
              <p className="lead">$0</p>
              <ul>
                <li>1 analysis/day</li>
                <li>Basic overlap & tone</li>
                <li>Keyword highlights</li>
              </ul>
              <div style={{ height: 12 }} />
              <a className="cta" href="#form">Run Free Analysis</a>
            </div>
            <div className="card" style={{ borderColor: 'rgba(14,165,255,0.35)' }}>
              <h3>Pro</h3>
              <p className="lead">$19/mo</p>
              <ul>
                <li>Unlimited analyses</li>
                <li>Pricing extraction</li>
                <li>Export to PDF</li>
              </ul>
              <div style={{ height: 12 }} />
              <a className="cta" href="#form">Go Pro</a>
            </div>
            <div className="card">
              <h3>Growth</h3>
              <p className="lead">$49/mo</p>
              <ul>
                <li>Team workspace</li>
                <li>History & trends</li>
                <li>Shareable reports</li>
              </ul>
              <div style={{ height: 12 }} />
              <a className="cta" href="#form">Scale up</a>
            </div>
          </div>
        </section>

        <section className="section container" id="form">
          <h2>Run your free analysis</h2>
          <p className="lead">Enter your product URL and up to three competitors. No signup required.</p>
          <form onSubmit={runAnalysis} className="card" style={{ display: 'grid', gap: 12 }}>
            <div className="form-row">
              <div>
                <label className="small">Your product URL</label>
                <input className="input" type="url" placeholder="https://yourdomain.com" value={productUrl} onChange={e => setProductUrl(e.target.value)} required />
              </div>
            </div>
            <div className="form-row two">
              <div>
                <label className="small">Competitor URL 1</label>
                <input className="input" type="url" placeholder="https://competitor1.com" value={compUrls[0]} onChange={e => handleCompUrlChange(0, e.target.value)} />
              </div>
              <div>
                <label className="small">Competitor URL 2</label>
                <input className="input" type="url" placeholder="https://competitor2.com" value={compUrls[1]} onChange={e => handleCompUrlChange(1, e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div>
                <label className="small">Competitor URL 3</label>
                <input className="input" type="url" placeholder="https://competitor3.com" value={compUrls[2]} onChange={e => handleCompUrlChange(2, e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="cta" type="submit" disabled={loading}>
                {loading ? <div className="spinner" /> : 'Run Free Analysis'}
              </button>
              <span className="small">Takes ~10–20 seconds</span>
            </div>
          </form>
          {loading && (
            <div style={{ marginTop: 12, color: 'var(--muted)' }}>
              <div className="spinner" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }} />
              {status}
            </div>
          )}
        </section>
      </main>

      <footer className="container footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>© {new Date().getFullYear()} Diffly. All rights reserved.</div>
          <div className="small">Built with confidence for founders.</div>
        </div>
      </footer>
    </div>
  )
}
