import React from 'react'
import './styles/Specs.css'

const SPEC_LABELS = {
  brand: 'Marca',
  model: 'Modelo',
  color: 'Color',
  material: 'Material',
  dimensions: 'Dimensiones',
  weight: 'Peso',
  warranty: 'Garantía',
}

const formatKey = (key) => {
  if (SPEC_LABELS[key]) return SPEC_LABELS[key]
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

const Specs = ({ product }) => {
  if (!product) return null

  const rows = []

  if (product.category?.name) {
    rows.push({ label: 'Categoría', value: product.category.name })
  }

  if (product.barcode) {
    rows.push({ label: 'Código de barras', value: product.barcode, mono: true })
  }

  if (product.specs && typeof product.specs === 'object') {
    Object.entries(product.specs).forEach(([key, val]) => {
      if (val !== null && val !== undefined && String(val).trim() !== '') {
        rows.push({ label: formatKey(key), value: String(val).trim() })
      }
    })
  }

  rows.push({
    label: 'Stock disponible',
    value:
      Number(product.stock ?? 0) > 0
        ? `${product.stock} ${Number(product.stock) === 1 ? 'unidad' : 'unidades'}`
        : 'Agotado',
  })

  rows.push({
    label: 'Código interno',
    value: `PROD-${String(product.id).padStart(4, '0')}`,
    mono: true,
  })

  return (
    <section className='specs-card'>
      <div className='specs-card__header'>
        <h2>Ficha técnica</h2>
        <span>Información verificada del catálogo</span>
      </div>

      <dl className='specs-grid'>
        {rows.map((row) => (
          <div key={row.label} className='specs-row'>
            <dt className='specs-row__key'>{row.label}</dt>
            <dd className={`specs-row__val ${row.mono ? 'specs-row__val--mono' : ''}`}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default Specs
