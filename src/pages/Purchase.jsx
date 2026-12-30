import React, { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import usePurchase from '../hooks/usePurchase'
import PurchaseCard from '../components/Purchase/PurchaseCard'
import './styles/Purchase.css'

const Purchase = () => {
    const { purchases, loadingPurchases, getAllPurchases } = usePurchase()

    useEffect(() => {
        getAllPurchases()
    }, [getAllPurchases])

    // Agrupar líneas por código de orden para mostrar 1 tarjeta limpia por pedido
    const groupedOrders = useMemo(() => {
        if (!Array.isArray(purchases) || purchases.length === 0) return []
        const map = new Map()
        for (const row of purchases) {
            const code = row.orderCode || `ORD-${String(row.id || 0).padStart(6, '0')}`
            if (!map.has(code)) {
                map.set(code, {
                    orderCode: code,
                    createdAt: row.createdAt,
                    status: row.status,
                    paymentStatus: row.paymentStatus,
                    paymentMethod: row.paymentMethod || 'Yape',
                    deliveryStage: Number(row.deliveryStage) || 1,
                    shippingAddress: row.shippingAddress || '',
                    totalAmount: 0,
                    items: [],
                })
            }
            const ord = map.get(code)
            const unitPrice = Number(row.product?.price) || 0
            const qty = Number(row.quantity) || 1
            const lineTotal = Number(row.totalPrice ?? qty * unitPrice)
            ord.totalAmount += lineTotal
            ord.items.push({
                id: row.id,
                quantity: qty,
                unitPrice,
                lineTotal,
                product: row.product || {},
            })
        }
        return Array.from(map.values())
    }, [purchases])

    const totalSpent = useMemo(
        () =>
            groupedOrders
                .filter((o) => o.status !== 'cancelled')
                .reduce((sum, o) => sum + o.totalAmount, 0),
        [groupedOrders]
    )

    return (
        <main className='purchase-page'>
            <header className='purchase-page__header'>
                <div>
                    <h1>Mis compras</h1>
                    <p>
                        {groupedOrders.length}{' '}
                        {groupedOrders.length === 1 ? 'pedido' : 'pedidos'} · Total acumulado{' '}
                        <strong>S/ {totalSpent.toFixed(2)}</strong>
                    </p>
                </div>
                <Link to='/' className='purchase-page__cta'>
                    Seguir comprando
                </Link>
            </header>

            {loadingPurchases ? (
                <div className='purchase-empty'>
                    <p>Cargando historial de compras...</p>
                </div>
            ) : groupedOrders.length === 0 ? (
                <div className='purchase-empty'>
                    <h3>Todavía no tienes compras</h3>
                    <p>Cuando realices un pedido aparecerá aquí con su detalle y seguimiento.</p>
                    <Link to='/' className='purchase-page__cta'>
                        Explorar tienda
                    </Link>
                </div>
            ) : (
                <div className='purchases-items'>
                    {groupedOrders.map((order) => (
                        <PurchaseCard key={order.orderCode} order={order} />
                    ))}
                </div>
            )}
        </main>
    )
}

export default Purchase