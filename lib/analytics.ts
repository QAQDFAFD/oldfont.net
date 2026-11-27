type FontEvent =
  | ['copy_text_success', styleId: string, 'unicode']
  | ['export_png_success', styleId: string, 'png']
  | ['export_4k_success', styleId: string, 'png_4k']
  | ['export_svg_success', styleId: string, 'svg']
  | ['export_stencil_success', styleId: string, 'stencil']
  | ['font_download_click', styleId: string, 'ttf' | 'google_fonts']
  | ['ai_generate_success', styleId: string, 'ai_effect' | 'tattoo_preview' | 'era_rewrite' | 'font_identify' | 'brand_concept']
  | ['paywall_view', styleId: string, 'paywall']
  | ['checkout_start', styleId: string, 'checkout']

type FontEventParams = {
  page_path: string
  style_id: string
  output_type: FontEvent[2]
}

declare global {
  interface Window {
    gtag?: (command: 'event', name: FontEvent[0], params: FontEventParams) => void
  }
}

export function trackFontEvent(...[name, styleId, outputType]: FontEvent) {
  if (typeof window === 'undefined') return
  window.gtag?.('event', name, {
    page_path: window.location.pathname,
    style_id: styleId,
    output_type: outputType
  })
}
