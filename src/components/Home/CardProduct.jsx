import React, { useState } from 'react'
import './styles/CardProduct.css'
import { useNavigate } from 'react-router-dom'
import { postCartThunk } from '../../store/slices/cart.slice'
import { useDispatch } from 'react-redux'

const CardProduct = ({ product }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [added, setAdded] = useState(false)

    const ratingAvg = Number(product.ratingAvg) || 0
    const reviewCount = Number(product.reviewCount) || 0
    const stock = Number(product.stock ?? 0)
    const outOfStock = stock <= 0

    const handleSelectProduct = () => {
        navigate(`/product/${product.id}`)
    }

    const handleBtnClick = async (e) => {
        e.stopPropagation()
        if (outOfStock) return
        await dispatch(postCartThunk(product))
        setAdded(true)
        setTimeout(() => setAdded(false), 1400)
    }

    return (
        <article className='product' onClick={handleSelectProduct}>
            <header className='product__header'>
                {outOfStock ? (
                    <span className='product__tag product__tag--out'>Agotado</span>
                ) : stock <= 5 ? (
                    <span className='product__tag product__tag--low'>Quedan {stock}</span>
                ) : null}
                <img
                    className='product__img product__img1'
                    src={product.images?.[0]?.url}
                    alt={product.title}
                />
                <img
                    className='product__img product__img2'
                    src={product.images?.[1]?.url || product.images?.[0]?.url}
                    alt={product.title}
                />
            </header>

            <section className='product__section'>
                <h3 className='product__title'>{product.title}</h3>
                <div className='product_rating'>
                    {reviewCount > 0 ? (
                        <>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <i
                                    key={star}
                                    className={
                                        ratingAvg >= star
                                            ? 'bx bxs-star'
                                            : ratingAvg >= star - 0.5
                                              ? 'bx bxs-star-half'
                                              : 'bx bx-star'
                                    }
                                ></i>
                            ))}
                            <span className='product_rating-number'>
                                {ratingAvg.toFixed(1)} ({reviewCount})
                            </span>
                        </>
                    ) : (
                        <span className='product_rating-new'>Nuevo en tienda</span>
                    )}
                </div>
            </section>

            <div className='product__price'>
                <span className='product__price-value'>
                    S/ {Number(product.price || 0).toFixed(2)}
                </span>
            </div>

            <button
                type='button'
                onClick={handleBtnClick}
                disabled={outOfStock}
                className='product__btn'
                title={outOfStock ? 'Agotado' : added ? 'Añadido al carrito' : 'Añadir al carrito'}
                style={
                    outOfStock
                        ? { background: '#cbd5e1', cursor: 'not-allowed' }
                        : added
                          ? { background: '#16a34a', color: '#fff' }
                          : undefined
                }
            >
                <i className={added ? 'bx bx-check' : 'bx bx-cart'}></i>
            </button>
        </article>
    )
}

export default CardProduct
