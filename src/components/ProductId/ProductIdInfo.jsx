import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Check, Minus, Plus, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import { postCartThunk } from '../../store/slices/cart.slice'
import { baseUrl } from '../../services/constants'
import './styles/ProductIdInfo.css'

const ProductIdInfo = ({ product }) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [quantity, setQuantity] = useState(1)
    const [added, setAdded] = useState(false)
    const [paymentNames, setPaymentNames] = useState([])

    const stock = Number(product?.stock ?? 0)
    const outOfStock = stock <= 0
    const ratingAvg = Number(product?.ratingAvg || 0)
    const reviewCount = Number(product?.reviewCount || 0)

    useEffect(() => {
        setQuantity(1)
    }, [product?.id])

    useEffect(() => {
        axios
            .get(`${baseUrl}/payments/methods`)
            .then((res) => {
                if (Array.isArray(res.data)) {
                    setPaymentNames(
                        res.data
                            .filter((m) => m.enabled !== false)
                            .map((m) => m.name)
                    )
                }
            })
            .catch(() => {})
    }, [])

    const handleQuantityAdd = () => {
        setQuantity((prev) => (stock > 0 ? Math.min(prev + 1, stock) : prev + 1))
    }

    const handleQuantityMinus = () => {
        setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
    }

    const handleAddCart = async () => {
        if (!product || outOfStock) return
        await dispatch(postCartThunk(product, quantity))
        setAdded(true)
        setTimeout(() => setAdded(false), 1600)
    }

    const handleBuyNow = async () => {
        if (!product || outOfStock) return
        await dispatch(postCartThunk(product, quantity))
        navigate('/cart')
    }

    const scrollToReviews = (e) => {
        e.preventDefault()
        const el = document.getElementById('reviews')
        if (el) el.scrollIntoView({ behavior: 'smooth' })
    }

    return (
        <section className='productId-I'>
            {product?.category?.name && (
                <Link
                    to={`/?categoryId=${product.categoryId}`}
                    className='productId-I__category'
                >
                    {product.category.name}
                </Link>
            )}

            <h1 className='productId-I__title'>{product?.title}</h1>

            <a
                href='#reviews'
                onClick={scrollToReviews}
                className='productId-rating'
            >
                {reviewCount > 0 ? (
                    <>
                        <span className='productId-rating__stars'>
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
                        </span>
                        <span className='productId-rating__text'>
                            <strong>{ratingAvg.toFixed(1)}</strong> ({reviewCount}{' '}
                            {reviewCount === 1 ? 'opinión' : 'opiniones'})
                        </span>
                    </>
                ) : (
                    <span className='productId-rating__empty'>
                        Sin valoraciones aún · Ver opiniones
                    </span>
                )}
            </a>

            <div className='productId-I__price-row'>
                <span className='productId-I__price'>
                    S/ {Number(product?.price || 0).toFixed(2)}
                </span>
                <span
                    className={`productId-I__stock ${
                        outOfStock
                            ? 'productId-I__stock--out'
                            : stock <= 5
                              ? 'productId-I__stock--low'
                              : ''
                    }`}
                >
                    {outOfStock
                        ? 'Agotado'
                        : stock <= 5
                          ? `Últimas ${stock} unidades`
                          : `Disponible (${stock} en stock)`}
                </span>
            </div>

            {product?.description?.trim() && (
                <p className='productId-I__description'>{product.description.trim()}</p>
            )}

            <div className='productId-buyItem'>
                <div className='productId-qty-row'>
                    <span className='productId-qty-label'>Cantidad</span>
                    <div className='productId-quantity'>
                        <button
                            type='button'
                            className='productId-quantity__btn'
                            onClick={handleQuantityMinus}
                            disabled={quantity <= 1 || outOfStock}
                            aria-label='Disminuir cantidad'
                        >
                            <Minus size={15} />
                        </button>
                        <span className='productId-quantity__val'>{quantity}</span>
                        <button
                            type='button'
                            className='productId-quantity__btn'
                            onClick={handleQuantityAdd}
                            disabled={outOfStock || (stock > 0 && quantity >= stock)}
                            aria-label='Aumentar cantidad'
                        >
                            <Plus size={15} />
                        </button>
                    </div>
                </div>

                <div className='productId-cta-group'>
                    <button
                        type='button'
                        className={`productId-addCart ${added ? 'productId-addCart--added' : ''}`}
                        onClick={handleAddCart}
                        disabled={outOfStock}
                    >
                        {added ? <Check size={18} /> : <ShoppingCart size={18} />}
                        <span>
                            {outOfStock
                                ? 'Sin stock'
                                : added
                                  ? 'Añadido al carrito'
                                  : 'Añadir al carrito'}
                        </span>
                    </button>

                    {!outOfStock && (
                        <button
                            type='button'
                            className='productId-buyNow'
                            onClick={handleBuyNow}
                        >
                            Comprar ahora
                        </button>
                    )}
                </div>
            </div>

            <div className='productId-benefits'>
                <div className='productId-benefit'>
                    <Truck size={16} />
                    <span>Envío con seguimiento en tiempo real o recojo en tienda.</span>
                </div>
                {paymentNames.length > 0 && (
                    <div className='productId-benefit'>
                        <ShieldCheck size={16} />
                        <span>Métodos de pago: {paymentNames.join(', ')}.</span>
                    </div>
                )}
            </div>
        </section>
    )
}

export default ProductIdInfo