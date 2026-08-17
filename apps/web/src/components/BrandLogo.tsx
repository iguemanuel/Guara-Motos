import { NavLink } from 'react-router'
import { brand } from '@web-motors/shared/theme'

export function BrandLogo({
  onClick,
  className,
}: {
  onClick?: () => void
  className?: string
}) {
  return (
    <NavLink to="/" className={`layout__brand ${className ?? ''}`.trim()} onClick={onClick}>
      <img src="/guaramotos-logo.png" alt={brand.name} />
    </NavLink>
  )
}
