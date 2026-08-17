import { Button } from 'primereact/button'
import { brand } from '@web-motors/shared/theme'

export function Contato() {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER

  return (
    <div className="contact-page">
      <h1>Fale com a {brand.name}</h1>
      <p>Guarapuava — PR</p>
      <p>Seg–Sáb, 9h às 18h</p>
      <a
        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Olá! Vim pelo site.')}`}
        target="_blank"
        rel="noreferrer"
      >
        <Button label="Chamar no WhatsApp" icon="pi pi-whatsapp" />
      </a>
    </div>
  )
}
