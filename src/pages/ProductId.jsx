import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../hooks/useFetch'
import ProductIdInfo from '../components/ProductId/ProductIdInfo'
import SliderImgs from '../components/ProductId/SliderImgs'
import SimilarProducts from '../components/ProductId/SimilarProducts'
import ProductReviews from '../components/ProductId/ProductReviews'
import Specs from '../components/ProductId/Specs'
import { baseUrl } from '../services/constants'
import './styles/ProductId.css'

const ProductId = () => {
  const { id } = useParams()
  const url = `${baseUrl}/products/${id}`

  const [product, getProductById] = useFetch(url)
  const [reviewStats, setReviewStats] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setReviewStats(null)
    getProductById()
  }, [id])

  const enrichedProduct = product
    ? {
        ...product,
        ratingAvg: reviewStats?.average ?? product.ratingAvg ?? 0,
        reviewCount: reviewStats?.count ?? product.reviewCount ?? 0,
      }
    : null

  return (
    <main className='productId'>
      <nav className='productId-breadcrumb' aria-label='Ruta de navegación'>
        <Link to='/'>Inicio</Link>
        <span>/</span>
        {enrichedProduct?.category?.name && (
          <>
            <Link to={`/?categoryId=${enrichedProduct.categoryId}`}>
              {enrichedProduct.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className='productId-breadcrumb__current'>
          {enrichedProduct?.title || 'Producto'}
        </span>
      </nav>

      {!enrichedProduct ? (
        <div className='productId-skeleton'>
          <div className='productId-skeleton__media' />
          <div className='productId-skeleton__info'>
            <div className='productId-skeleton__line w-40' />
            <div className='productId-skeleton__line w-80 h-lg' />
            <div className='productId-skeleton__line w-60' />
            <div className='productId-skeleton__line w-100 h-btn' />
          </div>
        </div>
      ) : (
        <>
          <section className='productId__hero-card'>
            <SliderImgs product={enrichedProduct} />
            <ProductIdInfo product={enrichedProduct} />
          </section>

          <section className='productId__specs-wrap'>
            <Specs product={enrichedProduct} />
          </section>

          <ProductReviews productId={id} onStatsChange={setReviewStats} />

          <SimilarProducts product={enrichedProduct} />
        </>
      )}
    </main>
  )
}

export default ProductId