/* Anything can call snackbar('text'); one host per area (public site, admin) shows it bottom-centre. */
export function snackbar(message: string) {
  window.dispatchEvent(new CustomEvent('md-snackbar', { detail: message }))
}
