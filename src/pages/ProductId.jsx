import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import useFetch from '../hooks/useFetch'
import ProductIdInfo from '../components/ProductId/ProductIdInfo'
import SliderImgs from '../components/ProductId/SliderImgs'
import SimilarProducts from '../components/ProductId/SimilarProducts'
import ProductReviews from '../components/ProductId/ProductReviews'
import './styles/ProductId.css'
import Specs from '../components/ProductId/Specs'
import { baseUrl } from '../services/constants'

const ProductId = () => {
  const { id } = useParams()
  const url = `${baseUrl}/products/${id}`

  const [product, getProductById] = useFetch(url)
  const [reviewStats, setReviewStats] = useState(null)

  useEffect(() => {
    setReviewStats(null)
    getProductById()
  }, [id])

  const enrichedProduct = product
    ? {
        ...product,
        ratingAvg: reviewStats?.average ?? product.ratingAvg ?? 0,
        reviewCount: reviewStats?.count ?? product.reviewCount ?? 0
      }
    : product

  return (
    <div className='productId'>
      <section className='productId__section'>
        <SliderImgs product={enrichedProduct} />
        <ProductIdInfo product={enrichedProduct} />
      </section>
      <section className='specs'>
        <Specs product={enrichedProduct} />
      </section>
      <ProductReviews productId={id} onStatsChange={setReviewStats} />
      <SimilarProducts product={enrichedProduct} />
    </div>
  )
}

export default ProductId