import { NavLink } from 'react-router'
import { Button } from 'primereact/button'
import { brand } from '@web-motors/shared/theme'
import { whatsappMessageUrl } from '@web-motors/shared/lib'
import { siteNavItems } from './siteNav'

const brandMainName = brand.name.replace(/\s+Racing$/, '')
const brandBadge = brand.name.slice(brandMainName.length).trim()

export function Footer() {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER
  const whatsappHref = whatsappMessageUrl('Olá! Vim pelo site.')
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="layout__brand">
            {brandMainName}
            {brandBadge && <span className="layout__badge">{brandBadge}</span>}
          </p>
          <p>
            Motos usadas com procedência verificada, documentação em dia e negociação direta pelo
            WhatsApp em Guarapuava — PR.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Rodapé">
          <h2>Navegação</h2>
          {siteNavItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-footer__contact">
          <h2>Contato</h2>
          <p>Guarapuava — PR</p>
          <p>Seg–Sáb, 9h às 18h</p>
          <a href={whatsappHref} target="_blank" rel="noreferrer">
            <Button label="WhatsApp" />
          </a>
          <p className="site-footer__phone">{whatsappNumber}</p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>
          © {year} {brand.name}. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  )
}
