import { NavLink, Outlet, useNavigate } from 'react-router'
import { ConfirmDialog } from 'primereact/confirmdialog'
import { Button } from 'primereact/button'
import { brand } from '@web-motors/shared/theme'
import { useAuth } from '../context/AuthContext'

export function AdminLayout() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    void navigate('/login')
  }

  return (
    <div className="admin-layout">
      <ConfirmDialog />
      <header className="admin-layout__header">
        <NavLink to="/" className="admin-layout__brand">
          <img src="/guaramotos-logo.png" alt={brand.name} />
          <span className="admin-layout__brand-label">Painel</span>
        </NavLink>
        <Button
          label="Sair"
          icon="pi pi-sign-out"
          text
          tooltip="Encerra a sessão deste painel"
          tooltipOptions={{ position: 'bottom' }}
          onClick={() => void handleSignOut()}
        />
      </header>
      <main className="admin-layout__main">
        <Outlet />
      </main>
    </div>
  )
}
