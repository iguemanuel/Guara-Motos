export const siteNavItems = [
  { to: '/', label: 'Início', end: true },
  { to: '/estoque', label: 'Estoque' },
  { to: '/contato', label: 'Contato' },
] as const

export function isNavItemActive(pathname: string, to: string, end?: boolean): boolean {
  if (to === '/estoque') {
    return pathname === '/estoque' || pathname.startsWith('/veiculos/')
  }
  if (end) {
    return pathname === to
  }
  return pathname === to || pathname.startsWith(`${to}/`)
}
