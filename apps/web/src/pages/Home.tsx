import { Link } from 'react-router'
import { Button } from 'primereact/button'
import { Carousel } from 'primereact/carousel'
import { usePublishedVehicles } from '../hooks/usePublishedVehicles'
import { VehicleCard } from '../components/VehicleCard'
import { mockReviews, type MockReview } from '../data/reviews'
import { whatsappMessageUrl } from '@web-motors/shared/lib'

const trustPoints = [
  {
    icon: 'pi pi-verified',
    title: 'Procedência verificada',
    description: 'Toda moto passa por conferência de documentação antes de entrar no estoque.',
  },
  {
    icon: 'pi pi-file-check',
    title: 'Documentação em dia',
    description: 'IPVA, transferência e histórico prontos — você busca e já sai andando.',
  },
  {
    icon: 'pi pi-whatsapp',
    title: 'Negociação direta',
    description: 'Fala direto com a loja pelo WhatsApp, sem intermediário.',
  },
]

const services = [
  {
    icon: 'pi pi-check-circle',
    title: 'Revisão completa',
    description: 'Mantemos sua moto segura e eficiente para rodar nas melhores condições.',
  },
  {
    icon: 'pi pi-sliders-h',
    title: 'Suspensão',
    description: 'Ajustes e reparos para garantir uma pilotagem suave.',
  },
  {
    icon: 'pi pi-circle-fill',
    title: 'Troca de pneus',
    description: 'Usamos as melhores marcas para garantir segurança e performance.',
  },
  {
    icon: 'pi pi-bolt',
    title: 'Elétrica',
    description: 'Soluções para problemas elétricos e instalação de acessórios.',
  },
  {
    icon: 'pi pi-filter',
    title: 'Troca de óleo',
    description: 'Usamos lubrificantes de alta qualidade para garantir durabilidade.',
  },
  {
    icon: 'pi pi-palette',
    title: 'Pintura',
    description: 'Personalização e retoques para deixar sua moto com visual impecável.',
  },
]

const instagramPosts = ['/instagram/post-1.mp4']

const instagramProfileUrl = 'https://www.instagram.com/guaramotorsracing/'

const googleMapsUrl =
  'https://www.google.com/maps/place/Guara+Motos+Racing/data=!4m2!3m1!1s0x0:0xc00a2667549efb94?sa=X&ved=1t:2428&ictx=111'

const googleMapsEmbedUrl = 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!3m2!1m1!4s13837915030292462484'

const reviewsResponsiveOptions = [
  { breakpoint: '1024px', numVisible: 2, numScroll: 1 },
  { breakpoint: '768px', numVisible: 1, numScroll: 1 },
]

function reviewItemTemplate(review: MockReview) {
  return (
    <div className="reviews__card">
      <div className="reviews__stars">
        {Array.from({ length: 5 }).map((_, index) => (
          <i key={index} className="pi pi-star-fill" aria-hidden="true" />
        ))}
      </div>
      <p className="reviews__text">&ldquo;{review.text}&rdquo;</p>
      <div className="reviews__meta">
        <span className="reviews__avatar" aria-hidden="true">
          {review.author.charAt(0)}
        </span>
        <span className="reviews__author">{review.author}</span>
      </div>
    </div>
  )
}

export function Home() {
  const { data: vehicles } = usePublishedVehicles({})
  const featured = (vehicles ?? []).slice(0, 3)

  return (
    <div>
      <section className="hero">
        <div className="hero__inner">
          <h1>Motos usadas com procedência garantida.</h1>
          <p>Compra e venda direta, sem intermediários, em Guarapuava — PR.</p>
          <Link to="/estoque" className="hero__cta">
            <Button label="Ver estoque" icon="pi pi-arrow-right" iconPos="right" />
          </Link>
        </div>
      </section>

      <section className="trust-points">
        <div className="trust-points__inner">
          {trustPoints.map((point) => (
            <div key={point.title} className="trust-points__item">
              <i className={point.icon} aria-hidden="true" />
              <h3>{point.title}</h3>
              <p>{point.description}</p>
            </div>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <div className="related-vehicles">
          <h2 className="vehicle-grid__title">Motos em destaque</h2>
          <div className="vehicle-grid">
            {featured.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
          <div className="related-vehicles__more">
            <Link to="/estoque">
              <Button label="Ver estoque completo" icon="pi pi-arrow-right" iconPos="right" outlined />
            </Link>
          </div>
        </div>
      )}

      <section className="services">
        <div className="services__inner">
          <div className="services__header">
            <div>
              <h2>Serviços de manutenção e reparos especializados</h2>
              <p>
                Oferecemos um atendimento técnico especializado para motos de alta cilindrada. Nossa
                equipe de profissionais qualificados garante a melhor performance para sua moto.
              </p>
            </div>
            <a
              href={whatsappMessageUrl('Olá! Quero marcar uma revisão para minha moto.')}
              target="_blank"
              rel="noreferrer"
              className="services__cta"
            >
              <Button label="Marque sua revisão agora" />
            </a>
          </div>

          <div className="services__grid">
            {services.map((service) => (
              <div key={service.title} className="services__item">
                <i className={service.icon} aria-hidden="true" />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reviews">
        <div className="reviews__inner">
          <div className="reviews__header">
            <h2 className="vehicle-grid__title">O que dizem nossos clientes</h2>
            <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="reviews__cta">
              <Button label="Ver no Google" icon="pi pi-google" outlined />
            </a>
          </div>
          <Carousel
            value={mockReviews}
            itemTemplate={reviewItemTemplate}
            numVisible={3}
            numScroll={1}
            circular
            autoplayInterval={6000}
            responsiveOptions={reviewsResponsiveOptions}
          />
        </div>
      </section>

      {instagramPosts.length > 0 && (
        <section className="instagram">
          <div className="instagram__inner">
            <div className="instagram__content">
              <h2 className="vehicle-grid__title">Conheça nossa loja</h2>
              <p>
                Bastidores da loja, motos chegando e serviços em andamento — acompanhe tudo em
                @guaramotorsracing.
              </p>
              <a href={instagramProfileUrl} target="_blank" rel="noreferrer">
                <Button label="Seguir no Instagram" icon="pi pi-instagram" outlined />
              </a>
            </div>

            <div className="instagram__videos">
              {instagramPosts.map((src) => (
                <div key={src} className="instagram__item">
                  <video src={src} autoPlay muted loop playsInline controls />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="location">
        <div className="location__inner">
          <div className="location__header">
            <div>
              <h2 className="vehicle-grid__title">Onde estamos</h2>
              <p>Guarapuava — PR · Seg–Sáb, 9h às 18h</p>
            </div>
            <a href={googleMapsUrl} target="_blank" rel="noreferrer">
              <Button label="Como chegar" icon="pi pi-map-marker" iconPos="right" />
            </a>
          </div>
          <iframe
            className="location__map"
            src={googleMapsEmbedUrl}
            title="Localização da Guará Motors Racing no Google Maps"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  )
}
