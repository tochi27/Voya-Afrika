/** The outgoing redirect to a partner, after the notice page. */
export function partnerRedirect(url: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: url,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      // Partners see that the visit came from VoyaAfrika, not which page.
      'Referrer-Policy': 'origin',
    },
  })
}
