import React from 'react'
import { useDispatch } from 'react-redux'
import { deleteCartThunk, updateCartQuantityThunk } from '../../store/slices/cart.slice'
import { safeImageUrl } from '../../utils/safeImageUrl'
import './styles/CartElement.css'

const CartElement = ({ productCart }) => {
    const dispatch = useDispatch()

    const product = productCart?.product || {}
    const quantity = Math.max(1, Number(productCart?.quantity) || 1)
    const price = Number(product?.price) || 0
    const subtotal = quantity * price
    const imageUrl = safeImageUrl(product?.images?.[0]?.url || '')

    const handleDelete = () => {
        dispatch(deleteCartThunk(productCart.id))
    }

    const handleDecrement = () => {
        dispatch(updateCartQuantityThunk(productCart, quantity - 1))
    }

    const handleIncrement = () => {
        dispatch(updateCartQuantityThunk(productCart, quantity + 1))
    }

    return (
        <article className='cartPage-product'>
            <header className='cartPage-product__header'>
                {imageUrl ? (
                    <img src={imageUrl} alt={product?.title || 'Producto'} />
                ) : (
                    <div className='cartPage-product__placeholder'>Sin imagen</div>
                )}
            </header>

            <section className='cartPage-product__body'>
                <h3>{product?.title || 'Producto'}</h3>
                <p className='cartPage-product__unit'>
                    Precio unitario: <strong>S/ {price.toFixed(2)}</strong>
                </p>
                <div className='cartPage-product__qty'>
                    <button
                        type='button'
                        className='cartPage-qty-btn'
                        onClick={handleDecrement}
                        aria-label='Disminuir cantidad'
                    >
                        −
                    </button>
                    <span className='cartPage-qty-value'>{quantity}</span>
                    <button
                        type='button'
                        className='cartPage-qty-btn'
                        onClick={handleIncrement}
                        aria-label='Aumentar cantidad'
                    >
                        +
                    </button>
                </div>
            </section>

            <footer className='cartPage-product__footer'>
                <span className='cartPage-product__sub-label'>Subtotal</span>
                <span className='cartPage-product__sub-value'>S/ {subtotal.toFixed(2)}</span>
                <button
                    type='button'
                    className='cartPage-product__delete'
                    onClick={handleDelete}
                    aria-label='Eliminar producto'
                >
                    <i style={{ fontSize: '1.35rem' }} className='bx bx-trash'></i>
                </button>
            </footer>
        </article>
    )
}

export default CartElement