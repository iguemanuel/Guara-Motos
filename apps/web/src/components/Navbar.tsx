import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Button } from 'primereact/button'
import { Sidebar } from 'primereact/sidebar'
import { brand } from '@web-motors/shared/theme'
import { whatsappMessageUrl } from '@web-motors/shared/lib'
import { isNavItemActive, siteNavItems } from './siteNav'

const brandMainName = brand.name.replace(/\s+Racing$/, '')
const brandBadge = brand.name.slice(brandMainName.length).trim()

function NavItems({
  onNavigate,
  className,
}: {
  onNavigate?: () => void
  className: string
}) {
  const { pathname } = useLocation()

  return (
    <nav className={className} aria-label="Principal">
      {siteNavItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={'end' in item ? item.end : undefined}
          className={`layout__nav-link${isNavItemActive(pathname, item.to, 'end' in item && item.end) ? ' layout__nav-link--active' : ''}`}
          onClick={onNavigate}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const whatsappHref = whatsappMessageUrl('Olá! Vim pelo site.')

  return (
    <>
      <header className="layout__header">
        <div className="layout__header-inner">
          <NavLink to="/" className="layout__brand">
            {brandMainName}
            {brandBadge && <span className="layout__badge">{brandBadge}</span>}
          </NavLink>

          <NavItems className="layout__nav layout__nav--desktop" />

          <div className="layout__actions">
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="layout__whatsapp">
              <Button label="WhatsApp" />
            </a>
            <Button
              className="layout__menu-toggle"
              icon="pi pi-bars"
              outlined
              aria-label="Abrir menu"
              onClick={() => {
                setMenuOpen(true)
              }}
            />
          </div>
        </div>
      </header>

      <Sidebar
        visible={menuOpen}
        onHide={() => {
          setMenuOpen(false)
        }}
        position="right"
        className="layout__sidebar"
        header="Menu"
      >
        <NavItems
          className="layout__nav layout__nav--drawer"
          onNavigate={() => {
            setMenuOpen(false)
          }}
        />
        <a href={whatsappHref} target="_blank" rel="noreferrer" className="layout__sidebar-whatsapp">
          <Button label="WhatsApp" />
        </a>
      </Sidebar>
    </>
  )
}
