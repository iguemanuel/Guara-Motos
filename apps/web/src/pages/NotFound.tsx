import { Link } from 'react-router'
import { Button } from 'primereact/button'

export function NotFound() {
  return (
    <div className="not-found">
      <h1>Página não encontrada</h1>
      <p>O que você procura não existe ou não está mais disponível.</p>
      <Link to="/estoque">
        <Button label="Voltar ao catálogo" icon="pi pi-arrow-left" />
      </Link>
    </div>
  )
}
