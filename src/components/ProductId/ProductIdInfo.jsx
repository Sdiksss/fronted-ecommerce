import React, { useState } from 'react'
import { postCartThunk } from '../../store/slices/cart.slice'
import { useDispatch } from 'react-redux'
import './styles/ProductIdInfo.css'

const ProductIdInfo = ({ product }) => {
    const [quantity, setQuantity] = useState(1)
    const [added, setAdded] = useState(false)

    const handleQuantityAdd = () => {
        setQuantity(quantity + 1)
    }

    const handleQuantityMinus = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1)
        }
    }

    const dispatch = useDispatch()

    const handleAddCart = async () => {
        if (!product) return
        await dispatch(postCartThunk(product, quantity))
        setAdded(true)
        setTimeout(() => setAdded(false), 1600)
    }

    return (
        <section className='productId-I'>
            <h3 className='productId-I__title'>{product?.title}</h3>
            <p className='productId-I__description'>{product?.description}</p>
            <footer>
                <div className='productId-I__ftr-price'>
                    <span>S/ </span>
                    <span>{product?.price}</span>
                </div>
                <div className='productId-I__ftr-stock'>
                    <span> • En stock</span>
                    <span> &mdash; {product?.stock} unidades</span>
                </div>
                <div className='productId-rating'>
                    {Number(product?.reviewCount) > 0 ? (
                        <>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <i
                                    key={star}
                                    className={
                                        Number(product?.ratingAvg) >= star
                                            ? 'bx bxs-star'
                                            : Number(product?.ratingAvg) >= star - 0.5
                                              ? 'bx bxs-star-half'
                                              : 'bx bx-star'
                                    }
                                ></i>
                            ))}
                            <span>
                                {' '}
                                {Number(product?.ratingAvg).toFixed(1)} ({product?.reviewCount}{' '}
                                {product?.reviewCount === 1 ? 'opinión' : 'opiniones'})
                            </span>
                        </>
                    ) : (
                        <span>Sin valoraciones aún</span>
                    )}
                </div>
                <div className='productId-buyItem'>
                    <div className='productId-quantity'>
                        <button className='productId-quantity__minus' onClick={handleQuantityMinus}>-</button>
                        <div>{quantity}</div>
                        <button className='productId-quantity__add' onClick={handleQuantityAdd}>+</button>
                    </div>
                    <button
                        className='productId-addCart'
                        onClick={handleAddCart}
                        style={added ? { background: '#16a34a' } : undefined}
                    >
                        {added ? 'Añadido al carrito ✓' : 'Añadir al carrito'}{' '}
                        <i className={added ? 'bx bx-check' : 'bx bx-cart'}></i>
                    </button>
                </div>
            </footer>
        </section>
    )
}

export default ProductIdInfo