import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { ArrowRight, CreditCard, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import { baseUrl } from '../services/constants'
import './styles/AboutUs.css'

const PILLARS = [
  {
    id: 1,
    icon: ShieldCheck,
    title: 'Compra protegida y clara',
    text: 'Precios transparentes en soles (S/), stock en tiempo real y reseñas únicamente de compradores verificados.',
  },
  {
    id: 2,
    icon: Truck,
    title: 'Seguimiento paso a paso',
    text: 'Cada pedido recibe un código único para revisar el estado de verificación de pago y despacho en cualquier momento.',
  },
  {
    id: 3,
    icon: PackageCheck,
    title: 'Control real de inventario',
    text: 'Nuestro catálogo está conectado directamente con almacén y punto de venta para evitar quiebres de stock.',
  },
]

export default function AboutUs() {
  const productsGlobal = useSelector((state) => state.productsGlobal)
  const products = productsGlobal?.results || []

  const [categories, setCategories] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])

  useEffect(() => {
    axios
      .get(`${baseUrl}/categories`)
      .then((res) => {
        if (Array.isArray(res.data)) setCategories(res.data)
      })
      .catch(() => {})

    axios
      .get(`${baseUrl}/payments/methods`)
      .then((res) => {
        if (Array.isArray(res.data)) {
          setPaymentMethods(res.data.filter((m) => m.enabled !== false))
        }
      })
      .catch(() => {})
  }, [])

  const categoryCounts = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      if (p.categoryId) map[p.categoryId] = (map[p.categoryId] || 0) + 1
    })
    return map
  }, [products])

  const inStockCount = useMemo(
    () => products.filter((p) => Number(p.stock ?? 0) > 0).length,
    [products]
  )

  return (
    <main className='about-page'>
      <header className='about-hero'>
        <span className='about-hero__eyebrow'>Tienda online oficial</span>
        <h1 className='about-hero__title'>
          Tecnología y componentes seleccionados, con stock real.
        </h1>
        <p className='about-hero__text'>
          Conectamos catálogo, pagos y despacho en un solo sistema para que compres rápido,
          claro y con seguimiento en tiempo real desde cualquier dispositivo.
        </p>

        <div className='about-hero__actions'>
          <Link to='/' className='about-btn about-btn--primary'>
            Explorar catálogo <ArrowRight size={16} />
          </Link>
          <Link to='/Tracking' className='about-btn about-btn--ghost'>
            Seguir un pedido
          </Link>
        </div>

        <div className='about-stats'>
          <div className='about-stat'>
            <strong>{products.length}</strong>
            <span>Productos activos</span>
          </div>
          <div className='about-stat'>
            <strong>{inStockCount}</strong>
            <span>Disponibles en stock</span>
          </div>
          <div className='about-stat'>
            <strong>{categories.length}</strong>
            <span>Categorías</span>
          </div>
          <div className='about-stat'>
            <strong>{paymentMethods.length || 5}</strong>
            <span>Métodos de pago</span>
          </div>
        </div>
      </header>

      {categories.length > 0 && (
        <section className='about-section'>
          <div className='about-section__head'>
            <h2>Categorías disponibles</h2>
            <p>Explora nuestro catálogo actualizado directamente desde la tienda.</p>
          </div>

          <div className='about-cats-grid'>
            {categories.map((cat) => {
              const count = categoryCounts[cat.id] || 0
              return (
                <Link
                  key={cat.id}
                  to={`/?categoryId=${cat.id}`}
                  className='about-cat-card'
                >
                  <div>
                    <h3>{cat.name}</h3>
                    <span>
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                  </div>
                  <ArrowRight size={18} />
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <section className='about-section'>
        <div className='about-section__head'>
          <h2>Cómo trabajamos</h2>
          <p>Procesos simples y transparentes en cada etapa de tu compra.</p>
        </div>

        <div className='about-pillars-grid'>
          {PILLARS.map((item) => {
            const Icon = item.icon
            return (
              <article key={item.id} className='about-pillar-card'>
                <div className='about-pillar-card__icon'>
                  <Icon size={20} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      {paymentMethods.length > 0 && (
        <section className='about-section'>
          <div className='about-section__head'>
            <h2>Métodos de pago habilitados</h2>
            <p>Opciones flexibles disponibles al finalizar tu compra.</p>
          </div>

          <div className='about-payments-grid'>
            {paymentMethods.map((method) => (
              <article key={method.id} className='about-payment-card'>
                <div className='about-payment-card__top'>
                  <CreditCard size={16} />
                  <strong>{method.name}</strong>
                </div>
                <p>{method.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <footer className='about-footer'>
        <p>© {new Date().getFullYear()} Store Online. Todos los derechos reservados.</p>
      </footer>
    </main>
  )
}