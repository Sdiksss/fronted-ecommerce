import React from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CreditCard, Truck } from 'lucide-react'
import { safeImageUrl } from '../../utils/safeImageUrl'
import './styles/PurchaseCard.css'

const STAGE_LABELS = {
    1: 'Pedido registrado',
    2: 'Pago verificado',
    3: 'Preparando envío',
    4: 'En camino',
    5: 'Entregado'
}

const PurchaseCard = ({ prod }) => {
    const product = prod?.product || {}
    const imageUrl = safeImageUrl(product?.images?.[0]?.url || '')
    const unitPrice = Number(product?.price) || 0
    const qty = Number(prod?.quantity) || 1
    const total = Number(prod?.totalPrice ?? qty * unitPrice)
    const orderCode = prod?.orderCode || `ORD-${String(prod?.id || 0).padStart(6, '0')}`
    const paymentMethod = prod?.paymentMethod || 'Yape'
    const isCancelled = prod?.status === 'cancelled'
    const isPaid = prod?.paymentStatus === 'paid' || prod?.status === 'completed'
    const stageLabel = isCancelled
        ? 'Cancelado'
        : STAGE_LABELS[Number(prod?.deliveryStage) || 1] || 'Pedido registrado'

    const dateText = prod?.createdAt
        ? new Date(prod.createdAt).toLocaleDateString('es-PE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
          })
        : ''

    return (
        <article className='purchase-card'>
            <div className='purchase-card__top'>
                <span className='purchase-card__code'>{orderCode}</span>
                <div className='purchase-card__badges'>
                    {isCancelled ? (
                        <span className='purchase-badge purchase-badge--cancelled'>Cancelado</span>
                    ) : (
                        <>
                            <span className={`purchase-badge ${isPaid ? 'purchase-badge--paid' : 'purchase-badge--pending'}`}>
                                {isPaid ? 'Pago aprobado' : 'Pago por verificar'}
                            </span>
                            <span className='purchase-badge purchase-badge--stage'>{stageLabel}</span>
                        </>
                    )}
                </div>
            </div>

            <div className='purchase-card__body'>
                <div className='purchase-card__media'>
                    {imageUrl ? (
                        <img src={imageUrl} alt={product?.title || 'Producto'} />
                    ) : (
                        <div className='purchase-card__placeholder'>Sin imagen</div>
                    )}
                </div>

                <div className='purchase-card__info'>
                    <h3>{product?.title || 'Producto'}</h3>
                    <p className='purchase-card__qty'>
                        {qty} × S/ {unitPrice.toFixed(2)}
                    </p>
                    <div className='purchase-card__meta'>
                        <span>
                            <CreditCard size={13} /> {paymentMethod}
                        </span>
                        {dateText && (
                            <span>
                                <Calendar size={13} /> {dateText}
                            </span>
                        )}
                    </div>
                </div>

                <div className='purchase-card__total'>
                    <small>Total</small>
                    <strong>S/ {total.toFixed(2)}</strong>
                </div>
            </div>

            <div className='purchase-card__footer'>
                <span className='purchase-card__address'>
                    {prod?.shippingAddress || 'Recojo en tienda / Por coordinar'}
                </span>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {!isCancelled && product?.id && (
                        <Link
                            to={`/product/${product.id}`}
                            className='purchase-card__track'
                            style={{ background: '#fef3c7', color: '#92400e' }}
                        >
                            ★ Calificar
                        </Link>
                    )}
                    <Link
                        to={`/Tracking?code=${encodeURIComponent(orderCode)}`}
                        className='purchase-card__track'
                    >
                        <Truck size={14} /> Seguir pedido
                    </Link>
                </div>
            </div>
        </article>
    )
}

export default PurchaseCard