import { escapeHtml } from '@/lib/sanitize'
import type { PlanTier } from '@/lib/billing'

export type LicenseCertificateInput = {
  holderEmail?: string
  plan: PlanTier
  designTitle: string
  fontName: string
  fontLicense: string
  outputFormat: string
}

export function generateLicenseCertificateHtml(input: LicenseCertificateInput): {
  certificateId: string
  html: string
} {
  const timestamp = new Date().toISOString()
  const certificateId = `OF-LIC-${Date.now().toString(36).toUpperCase()}`
  const scope =
    input.plan === 'pro'
      ? 'Commercial & Print-on-Demand (POD) Usage for rendered lettering and SIL OFL/Apache outlines (exception: Old Englishish Regular is personal-use only)'
      : 'Free Tier — Personal & Preview Use (Pro Export Pass required for commercial & POD rights)'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>OldFont Studio License Certificate — ${escapeHtml(certificateId)}</title>
<style>
  body { font-family: Georgia, serif; background: #f7f4eb; color: #1f2937; margin: 0; padding: 40px; }
  .card { max-width: 760px; margin: 0 auto; background: #fff; border: 3px double #b08d57; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); }
  .eyebrow { text-transform: uppercase; letter-spacing: 0.16em; font-size: 12px; color: #b08d57; font-weight: bold; }
  h1 { margin: 8px 0 16px; font-size: 28px; color: #1f2937; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; font-family: system-ui, sans-serif; font-size: 14px; }
  td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  td.label { width: 210px; font-weight: 600; color: #4b5563; }
  .note { font-family: system-ui, sans-serif; font-size: 13px; line-height: 1.6; color: #4b5563; background: #f9f6ee; padding: 16px; border-left: 3px solid #b08d57; }
</style>
</head>
<body>
  <div class="card">
    <div class="eyebrow">OldFont.net Studio · Usage &amp; Asset Provenance</div>
    <h1>Commercial &amp; Print-on-Demand License Certificate</h1>
    <p>This certificate records the rendered artwork export generated via OldFont.net Studio under an active paid entitlement.</p>
    <table>
      <tr><td class="label">Certificate ID</td><td>${escapeHtml(certificateId)}</td></tr>
      <tr><td class="label">Issued Timestamp (UTC)</td><td>${escapeHtml(timestamp)}</td></tr>
      <tr><td class="label">License Holder</td><td>${escapeHtml(input.holderEmail || 'Authorized Studio Member')}</td></tr>
      <tr><td class="label">Active Tier</td><td>${escapeHtml(input.plan.toUpperCase())}</td></tr>
      <tr><td class="label">Authorized Scope</td><td>${escapeHtml(scope)}</td></tr>
      <tr><td class="label">Artwork / Project Title</td><td>${escapeHtml(input.designTitle)}</td></tr>
      <tr><td class="label">Base Typeface</td><td>${escapeHtml(input.fontName)}</td></tr>
      <tr><td class="label">Underlying Font License</td><td>${escapeHtml(input.fontLicense)}</td></tr>
      <tr><td class="label">Export Format</td><td>${escapeHtml(input.outputFormat)}</td></tr>
    </table>
    <div class="note">
      <strong>License Terms:</strong> You are granted worldwide, non-exclusive rights to use the exported raster (PNG) or outlined vector (SVG) artwork in commercial client work, logos, packaging, apparel, and Print-on-Demand (Etsy, Shopify, Printful) products. Underlying open-source font binaries retain their original author copyright and SIL Open Font License / Apache terms; you may not redistribute raw font files as standalone competing font products. Exception: Old Englishish Regular is licensed for personal use only and is excluded from commercial & POD usage rights.
    </div>
  </div>
</body>
</html>`

  return { certificateId, html }
}

export function downloadLicenseCertificate(input: LicenseCertificateInput) {
  const { certificateId, html } = generateLicenseCertificateHtml(input)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${certificateId}.html`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  return certificateId
}
