import { NavLink } from 'react-router'
import { brand } from '@web-motors/shared/theme'
import { formatPhone, whatsappMessageUrl } from '@web-motors/shared/lib'
import { BrandLogo } from './BrandLogo'
import { siteNavItems } from './siteNav'

export function Footer() {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER
  const whatsappHref = whatsappMessageUrl('Olá! Vim pelo site.')
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <BrandLogo />
          <p>
            Motos novas e seminovas com procedência verificada, documentação em dia e negociação direta pelo
            WhatsApp em Guarapuava — PR.
          </p>
          <div className="site-footer__social">
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="site-footer__social-link site-footer__social-link--instagram"
            >
              <i className="pi pi-instagram" aria-hidden="true" />
            </a>
            <a
              href={brand.facebookUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="site-footer__social-link site-footer__social-link--facebook"
            >
              <i className="pi pi-facebook" aria-hidden="true" />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="site-footer__social-link site-footer__social-link--whatsapp"
            >
              <i className="pi pi-whatsapp" aria-hidden="true" />
            </a>
          </div>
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
          <a href={`tel:+${whatsappNumber}`} className="site-footer__phone">
            {formatPhone(whatsappNumber)}
          </a>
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
