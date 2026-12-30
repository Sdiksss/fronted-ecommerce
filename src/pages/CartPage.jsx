import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, ShoppingBag, CheckCircle2 } from 'lucide-react'
import CartElement from '../components/cart/CartElement'
import usePurchase from '../hooks/usePurchase'
import useAuthentication from '../hooks/useAuthentication'
import './styles/CartPage.css'
import CartPayment from '../components/cart/CartPayment'

const CartPage = () => {
  const navigate = useNavigate()
  const cart = useSelector((states) => states.cart)
  const { isLoggedIn } = useAuthentication()
  const logged = isLoggedIn()

  const { makePurchases, isPurchasing, purchaseError } = usePurchase()
  const [purchaseDone, setPurchaseDone] = useState(false)

  const totalItems =
    cart?.reduce((acc, cv) => acc + (Number(cv.quantity) || 1), 0) || 0

  const totalPrice =
    cart?.reduce((acc, cv) => {
      const qty = Number(cv.quantity) || 1
      const price = Number(cv.product?.price) || 0
      return acc + qty * price
    }, 0) || 0

  const handlePurchase = async () => {
    if (!logged) {
      navigate('/login', {
        state: { from: '/cart', reason: 'checkout' }
      })
      return
    }

    const result = await makePurchases()
    if (result.success) {
      setPurchaseDone(true)
    }
  }

  return (
    <>
      <section className='carPage-body'>
        {purchaseDone ? (
          <div className='cartPage-empty-card cartPage-empty-card--success'>
            <CheckCircle2 size={44} />
            <h2>¡Compra realizada con éxito!</h2>
            <p>
              Tu pedido ha sido registrado. Puedes consultar el historial y estado en tu sección de compras.
            </p>
            <div className='cartPage-empty-actions'>
              <Link to='/purchases' className='cartPage-link-primary'>
                Ver mis compras
              </Link>
              <Link to='/' className='cartPage-link-secondary'>
                Seguir comprando
              </Link>
            </div>
          </div>
        ) : !cart || cart.length === 0 ? (
          <div className='cartPage-empty-card'>
            <ShoppingBag size={42} />
            <h2>Tu carrito está vacío</h2>
            <p>
              Explora la tienda y agrega los productos que quieras, incluso antes de iniciar sesión.
            </p>
            <Link to='/' className='cartPage-link-primary'>
              Explorar productos
            </Link>
          </div>
        ) : (
          <>
            <div className='cartPage-products'>
              <div className='cartPage-products-head'>
                <h2>Tu carrito ({totalItems} {totalItems === 1 ? 'artículo' : 'artículos'})</h2>
                {!logged && (
                  <span className='cartPage-guest-pill'>
                    Modo invitado · Guardado localmente
                  </span>
                )}
              </div>
              {cart.map((productCart) => (
                <CartElement
                  key={productCart.id}
                  productCart={productCart}
                />
              ))}
            </div>

            <footer className='cartPage-footer'>
              <div className='cartPage-info'>
                <h2 className='cartPage-summary'>Resumen</h2>
                <div className='cartPage-purchase_cost'>
                  <span>Artículos ({totalItems})</span>
                  <span>S/ {totalPrice.toFixed(2)}</span>
                </div>
                <div className='cartPage-purchase_cost cartPage-purchase_cost--total'>
                  <span>Estimación total</span>
                  <span>S/ {totalPrice.toFixed(2)}</span>
                </div>

                {!logged && (
                  <div className='cartPage-guest-notice'>
                    <Lock size={15} />
                    <span>
                      Para comprar necesitas iniciar sesión. Conservaremos todos los productos de tu carrito al ingresar.
                    </span>
                  </div>
                )}

                {purchaseError && (
                  <p className='cartPage-error'>{purchaseError}</p>
                )}

                <button
                  type='button'
                  className='cartPage_btn-purchase'
                  onClick={handlePurchase}
                  disabled={isPurchasing}
                >
                  {isPurchasing
                    ? 'Procesando compra...'
                    : logged
                      ? 'Finalizar compra'
                      : 'Iniciar sesión para comprar'}
                </button>

                {!logged && (
                  <p className='cartPage-register-hint'>
                    ¿No tienes cuenta?{' '}
                    <Link to='/register' state={{ from: '/cart', reason: 'checkout' }}>
                      Regístrate aquí
                    </Link>
                  </p>
                )}
              </div>

              <div className='cartPage__buyer-protection'>
                <h3 className='cartPage__buy-protect-title'>Protección del comprador</h3>
                <p className='cartPage__buy-protect-description'>
                  Recibe un reembolso de tu dinero si el artículo no llega o es diferente al de la descripción.
                </p>
              </div>
            </footer>
          </>
        )}
      </section>

      {cart && cart.length > 0 && (
        <section>
          <CartPayment />
        </section>
      )}
    </>
  )
}

export default CartPage