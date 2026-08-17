import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Button } from 'primereact/button'
import { Sidebar } from 'primereact/sidebar'
import { whatsappMessageUrl } from '@web-motors/shared/lib'
import { BrandLogo } from './BrandLogo'
import { isNavItemActive, siteNavItems } from './siteNav'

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
          <BrandLogo />

          <NavItems className="layout__nav layout__nav--desktop" />

          <div className="layout__actions">
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="layout__whatsapp">
              <Button icon="pi pi-whatsapp" rounded aria-label="Chamar no WhatsApp" />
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
        header={
          <BrandLogo
            onClick={() => {
              setMenuOpen(false)
            }}
          />
        }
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
