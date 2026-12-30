import React, { useState } from 'react'
import './styles/CardProduct.css'
import { useNavigate } from 'react-router-dom'
import { postCartThunk } from '../../store/slices/cart.slice'
import { useDispatch } from 'react-redux'

const CardProduct = ({ product }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [added, setAdded] = useState(false)

    const handleSelectProduct = () => {
        navigate(`/product/${product.id}`)
    }

    const handleBtnClick = async (e) => {
        e.stopPropagation()
        await dispatch(postCartThunk(product))
        setAdded(true)
        setTimeout(() => setAdded(false), 1400)
    }

    return (
        <article className='product' onClick={handleSelectProduct}>
            <header className='product__header'>
                <img className='product__img product__img1' src={product.images?.[0]?.url} alt={product.title} />
                <img className='product__img product__img2' src={product.images?.[1]?.url || product.images?.[0]?.url} alt={product.title} />
            </header>

            <section className='product__section'>
                <h3 className='product__title'>{product.title}</h3>
                <div className='product_rating'>
                    <i className='bx bxs-star'></i>
                    <i className='bx bxs-star'></i>
                    <i className='bx bxs-star'></i>
                    <i className='bx bxs-star'></i>
                    <i className='bx bxs-star-half'></i>
                    <span className='product_rating-number'>4.5</span>
                </div>
            </section>

            <div className='product__price'>
                <span className='product__price-value'>S/ {product.price}</span>
            </div>

            <button
                type='button'
                onClick={handleBtnClick}
                className='product__btn'
                title={added ? 'Añadido al carrito' : 'Añadir al carrito'}
                style={added ? { background: '#16a34a', color: '#fff' } : undefined}
            >
                <i className={added ? 'bx bx-check' : 'bx bx-cart'}></i>
            </button>
        </article>
    )
}

export default CardProduct

