/**
 * Construit un chemin interne en respectant le `base` d'Astro.
 * url('a-propos/') → '/marina/a-propos/' (ou '/a-propos/' avec base '/').
 */
export function url(path = '', base: string = import.meta.env.BASE_URL): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  return b + path.replace(/^\/+/, '');
}
