import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, ShoppingBag, CheckCircle2, MessageCircle, Truck } from 'lucide-react'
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

  const [paymentMethod, setPaymentMethod] = useState('Yape')
  const [paymentReference, setPaymentReference] = useState('')
  const [shippingAddress, setShippingAddress] = useState('')
  const [completedOrder, setCompletedOrder] = useState(null)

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

    const totalSnapshot = totalPrice
    const result = await makePurchases({
      paymentMethod,
      paymentReference,
      shippingAddress
    })
    if (result.success) {
      setCompletedOrder({
        orderCode: result.orderCode || 'ORD-CONFIRMADO',
        paymentMethod,
        paymentReference,
        total: totalSnapshot
      })
    }
  }

  const handleSendWhatsApp = () => {
    if (!completedOrder) return
    const phoneNumber = '51900001090'
    const refPart = completedOrder.paymentReference
      ? ` | N° operación: ${completedOrder.paymentReference}`
      : ''
    const message = `Hola, acabo de realizar el pedido ${completedOrder.orderCode} por S/ ${completedOrder.total.toFixed(2)} mediante ${completedOrder.paymentMethod}${refPart}. Adjunto mi comprobante.`
    window.open(
      `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,
      '_blank'
    )
  }

  return (
    <section className='carPage-body'>
      {completedOrder ? (
        <div className='cartPage-empty-card cartPage-empty-card--success'>
          <CheckCircle2 size={46} />
          <h2>¡Pedido registrado con éxito!</h2>
          <div className='cartPage-order-badge'>
            Código de seguimiento: <strong>{completedOrder.orderCode}</strong>
          </div>
          <p>
            Total: <strong>S/ {completedOrder.total.toFixed(2)}</strong> · Método:{' '}
            <strong>{completedOrder.paymentMethod}</strong>. Tu pedido ya aparece en tu
            historial y en el panel de la tienda.
          </p>
          <div className='cartPage-empty-actions'>
            <Link
              to={`/Tracking?code=${encodeURIComponent(completedOrder.orderCode)}`}
              className='cartPage-link-primary'
            >
              <Truck size={16} /> Seguir mi pedido
            </Link>
            <Link to='/purchases' className='cartPage-link-secondary'>
              Ver mis compras
            </Link>
            {['Yape', 'Plin', 'Transferencia'].includes(completedOrder.paymentMethod) && (
              <button
                type='button'
                className='cartPage-link-whatsapp'
                onClick={handleSendWhatsApp}
              >
                <MessageCircle size={16} /> Enviar comprobante por WhatsApp
              </button>
            )}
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
              <h2>
                Tu carrito ({totalItems} {totalItems === 1 ? 'artículo' : 'artículos'})
              </h2>
              {!logged && (
                <span className='cartPage-guest-pill'>
                  Modo invitado · Guardado localmente
                </span>
              )}
            </div>

            {cart.map((productCart) => (
              <CartElement key={productCart.id} productCart={productCart} />
            ))}

            <CartPayment
              paymentMethod={paymentMethod}
              onChangePaymentMethod={setPaymentMethod}
              paymentReference={paymentReference}
              onChangePaymentReference={setPaymentReference}
              shippingAddress={shippingAddress}
              onChangeShippingAddress={setShippingAddress}
              totalPrice={totalPrice}
            />
          </div>

          <footer className='cartPage-footer'>
            <div className='cartPage-info'>
              <h2 className='cartPage-summary'>Resumen del pedido</h2>
              <div className='cartPage-purchase_cost'>
                <span>Artículos ({totalItems})</span>
                <span>S/ {totalPrice.toFixed(2)}</span>
              </div>
              <div className='cartPage-purchase_cost'>
                <span>Método de pago</span>
                <strong>{paymentMethod}</strong>
              </div>
              <div className='cartPage-purchase_cost cartPage-purchase_cost--total'>
                <span>Total a pagar</span>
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

              {purchaseError && <p className='cartPage-error'>{purchaseError}</p>}

              <button
                type='button'
                className='cartPage_btn-purchase'
                onClick={handlePurchase}
                disabled={isPurchasing}
              >
                {isPurchasing
                  ? 'Procesando pedido...'
                  : logged
                    ? `Confirmar compra (${paymentMethod})`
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
  )
}

export default CartPage