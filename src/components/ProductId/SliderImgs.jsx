import React, { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react'
import { safeImageUrl } from '../../utils/safeImageUrl'
import './styles/SliderImgs.css'

const SliderImgs = ({ product }) => {
  const images = Array.isArray(product?.images) ? product.images : []
  const [indexImg, setIndexImg] = useState(0)

  useEffect(() => {
    setIndexImg(0)
  }, [product?.id])

  const safeIndex = images.length > 0 ? Math.min(indexImg, images.length - 1) : 0
  const currentImg = images[safeIndex]

  const handlePrevious = () => {
    if (images.length <= 1) return
    setIndexImg((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }

  const handleNext = () => {
    if (images.length <= 1) return
    setIndexImg((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }

  return (
    <div className='slider-container'>
      <div className='slider-body'>
        {images.length > 1 && (
          <button
            type='button'
            onClick={handlePrevious}
            className='slider__btn slider__left'
            aria-label='Imagen anterior'
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <div className='slider__stage'>
          {currentImg?.url ? (
            <img
              className='slider__img'
              src={safeImageUrl(currentImg.url)}
              alt={product?.title || 'Producto'}
            />
          ) : (
            <div className='slider__empty'>
              <ImageIcon size={40} />
              <span>Sin imagen disponible</span>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <>
            <button
              type='button'
              onClick={handleNext}
              className='slider__btn slider__right'
              aria-label='Siguiente imagen'
            >
              <ChevronRight size={18} />
            </button>
            <span className='slider__counter'>
              {safeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className='slider__footer'>
          {images.map((imgInfo, i) => (
            <button
              type='button'
              key={imgInfo.id || i}
              className={`slider__thumb ${i === safeIndex ? 'slider__thumb--active' : ''}`}
              onClick={() => setIndexImg(i)}
              aria-label={`Ver imagen ${i + 1}`}
            >
              <img
                className='slider__img-footer'
                src={safeImageUrl(imgInfo.url)}
                alt={`${product?.title || 'Producto'} ${i + 1}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SliderImgs