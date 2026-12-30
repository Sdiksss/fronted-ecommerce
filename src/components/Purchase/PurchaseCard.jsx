import React from 'react'
import { Link } from 'react-router-dom'
import { safeImageUrl } from '../../utils/safeImageUrl'
import './styles/PurchaseCard.css'

const STAGE_LABELS = {
    1: 'Pedido registrado',
    2: 'Pago confirmado',
    3: 'En preparación',
    4: 'En camino',
    5: 'Entregado',
}

const PurchaseCard = ({ order }) => {
    const isCancelled = order.status === 'cancelled'
    const isDelivered = !isCancelled && order.deliveryStage >= 5
    const isPaid = order.paymentStatus === 'paid' || order.status === 'completed'

    const statusText = isCancelled
        ? 'Cancelado'
        : isDelivered
          ? 'Entregado'
          : !isPaid
            ? 'Pendiente de confirmación'
            : STAGE_LABELS[order.deliveryStage] || 'En proceso'

    const dotClass = isCancelled
        ? 'is-cancelled'
        : isDelivered
          ? 'is-delivered'
          : isPaid
            ? 'is-active'
            : 'is-pending'

    const dateText = order.createdAt
        ? new Date(order.createdAt).toLocaleDateString('es-PE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          })
        : ''

    return (
        <article className='order-card'>
            <header className='order-card__head'>
                <div className='order-card__meta'>
                    {dateText && <span className='order-card__date'>{dateText}</span>}
                    <span className='order-card__sep'>·</span>
                    <span className='order-card__code'>{order.orderCode}</span>
                </div>

                <span className={`order-card__status ${dotClass}`}>
                    <i className='order-card__dot' aria-hidden='true' />
                    {statusText}
                </span>
            </header>

            <div className='order-card__items'>
                {order.items.map((item) => {
                    const img = safeImageUrl(item.product?.images?.[0]?.url || '')
                    return (
                        <div key={item.id} className='order-item'>
                            <Link
                                to={item.product?.id ? `/product/${item.product.id}` : '/'}
                                className='order-item__media'
                            >
                                {img ? (
                                    <img src={img} alt={item.product?.title || 'Producto'} />
                                ) : (
                                    <span className='order-item__noimg'>Sin foto</span>
                                )}
                            </Link>

                            <div className='order-item__info'>
                                <Link
                                    to={item.product?.id ? `/product/${item.product.id}` : '/'}
                                    className='order-item__title'
                                >
                                    {item.product?.title || 'Producto'}
                                </Link>
                                <span className='order-item__sub'>
                                    {item.quantity} {item.quantity === 1 ? 'unidad' : 'unidades'} · S/{' '}
                                    {item.unitPrice.toFixed(2)}
                                </span>
                            </div>

                            <div className='order-item__right'>
                                <strong className='order-item__price'>
                                    S/ {item.lineTotal.toFixed(2)}
                                </strong>
                                {!isCancelled && item.product?.id && (
                                    <Link
                                        to={`/product/${item.product.id}`}
                                        className='order-item__rate'
                                    >
                                        Opinar
                                    </Link>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            <footer className='order-card__foot'>
                <div className='order-card__summary'>
                    <span className='order-card__pay'>
                        {order.paymentMethod} ·{' '}
                        {order.shippingAddress || 'Recojo en tienda'}
                    </span>
                    <strong className='order-card__total'>
                        Total S/ {order.totalAmount.toFixed(2)}
                    </strong>
                </div>

                <Link
                    to={`/Tracking?code=${encodeURIComponent(order.orderCode)}`}
                    className='order-card__action'
                >
                    Ver seguimiento
                </Link>
            </footer>
        </article>
    )
}

export default PurchaseCard