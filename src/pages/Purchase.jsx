import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag } from 'lucide-react'
import usePurchase from '../hooks/usePurchase'
import PurchaseCard from '../components/Purchase/PurchaseCard'
import './styles/Purchase.css'

const Purchase = () => {
    const { purchases, loadingPurchases, getAllPurchases } = usePurchase()

    useEffect(() => {
        getAllPurchases()
    }, [getAllPurchases])

    const totalSpent =
        purchases?.reduce((sum, p) => sum + (Number(p.totalPrice) || 0), 0) || 0

    return (
        <section className='purchase-page'>
            <header className='purchase-page__header'>
                <div>
                    <h2>Mis Compras</h2>
                    <p>
                        {purchases?.length || 0}{' '}
                        {purchases?.length === 1 ? 'pedido registrado' : 'pedidos registrados'} ·
                        Total histórico: <strong>S/ {totalSpent.toFixed(2)}</strong>
                    </p>
                </div>
                <Link to='/' className='purchase-page__cta'>
                    Seguir comprando
                </Link>
            </header>

            {loadingPurchases ? (
                <div className='purchase-empty'>
                    <Package size={36} />
                    <p>Cargando tus compras...</p>
                </div>
            ) : !purchases || purchases.length === 0 ? (
                <div className='purchase-empty'>
                    <ShoppingBag size={40} />
                    <h3>Aún no tienes compras registradas</h3>
                    <p>Cuando completes un pedido aparecerá aquí con su código de seguimiento.</p>
                    <Link to='/' className='purchase-page__cta'>
                        Explorar tienda
                    </Link>
                </div>
            ) : (
                <div className='purchases-items'>
                    {purchases.map((prod) => (
                        <PurchaseCard key={prod.id} prod={prod} />
                    ))}
                </div>
            )}
        </section>
    )
}

export default Purchase