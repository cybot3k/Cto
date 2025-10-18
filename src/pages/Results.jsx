import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { Radar, Bar } from 'react-chartjs-2'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

export default function Results() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const reportRef = useRef(null)

  useEffect(() => {
    const raw = localStorage.getItem('diffly-last-report')
    if (!raw) {
      navigate('/')
      return
    }
    try {
      setData(JSON.parse(raw))
    } catch (e) {
      navigate('/')
    }
  }, [navigate])

  const keywordRadar = useMemo(() => {
    if (!data) return null
    const labels = data.charts?.keywordRadar?.labels || []
    const datasets = data.charts?.keywordRadar?.datasets || []
    return { labels, datasets }
  }, [data])

  const overlapBar = useMemo(() => {
    if (!data) return null
    const labels = data.charts?.overlapBar?.labels || []
    const datasets = data.charts?.overlapBar?.datasets || []
    return { labels, datasets }
  }, [data])

  async function exportPDF() {
    const el = reportRef.current
    if (!el) return
    const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#0b0e14' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth
    const imgHeight = canvas.height * imgWidth / canvas.width

    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    pdf.save('diffly-report.pdf')
  }

  if (!data) return null

  return (
    <div>
      <header className="container nav">
        <div className="brand">
          <div className="brand-logo">Δ</div>
          <div>Diffly</div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="cta secondary" onClick={() => navigate('/')}>New analysis</button>
          <button className="cta" onClick={exportPDF}>Export PDF</button>
        </div>
      </header>

      <main className="container" ref={reportRef}>
        <section className="hero">
          <span className="badge">Analysis complete</span>
          <h1>Differentiation report</h1>
          <p className="lead">Product: <span className="kbd">{data.productUrl}</span></p>
        </section>

        <section className="grid grid-3">
          <div className="card">
            <h3>Differentiation score</h3>
            <div style={{ fontSize: 48, fontWeight: 800 }}>{Math.round(data.differentiationScore)}<span className="small">/100</span></div>
          </div>
          <div className="card">
            <h3>Average overlap</h3>
            <div style={{ fontSize: 48, fontWeight: 800 }}>{Math.round(data.overlapPercentage)}<span className="small">%</span></div>
          </div>
          <div className="card">
            <h3>Pricing summary</h3>
            <div className="small">{data.pricingComparison?.summary || 'Pricing signals detected.'}</div>
          </div>
        </section>

        <section className="section">
          <h2>Unique selling points</h2>
          <div className="grid grid-3">
            {data.uniqueSellingPoints?.slice(0,9).map((usp, i) => (
              <div className="card" key={i}>{usp}</div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Suggested repositioning ideas</h2>
          <div className="grid grid-2">
            {data.suggestedRepositioningIdeas?.map((idea, i) => (
              <div className="card" key={i}>{idea}</div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Competitor overlap</h2>
          <div className="card">
            {overlapBar && <Bar data={overlapBar} options={{ plugins: { legend: { position: 'bottom' } }, scales: { y: { ticks: { color: '#e6e9ef' }, grid: { color: 'rgba(255,255,255,0.06)'} }, x: { ticks: { color: '#e6e9ef' }, grid: { color: 'rgba(255,255,255,0.06)'} } } }} />}
          </div>
        </section>

        <section className="section">
          <h2>Tone & keywords</h2>
          <div className="card">
            {keywordRadar && <Radar data={keywordRadar} options={{ plugins: { legend: { position: 'bottom' } }, scales: { r: { grid: { color: 'rgba(255,255,255,0.06)' }, angleLines: { color: 'rgba(255,255,255,0.06)' }, pointLabels: { color: '#e6e9ef' }, ticks: { display: false } } } }} />}
          </div>
        </section>

        <section className="section">
          <h2>Detailed pricing</h2>
          <div className="grid grid-3">
            <div className="card"><strong>Product</strong><div className="small">{data.pricingComparison?.product?.summary || '—'}</div></div>
            {data.pricingComparison?.competitors?.map((c, i) => (
              <div className="card" key={i}><strong>{c.url}</strong><div className="small">{c.summary || '—'}</div></div>
            ))}
          </div>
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
