import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { baseUrl } from '../services/constants';
import getConfigAuth from '../utils/getConfigAuth';
import useAuthentication from '../hooks/useAuthentication';
import './styles/Tracking.css';

const DELIVERY_STEPS = [
  {
    stage: 1,
    title: 'Pedido registrado',
    desc: 'Tu orden fue guardada en el sistema y el stock quedó reservado.',
    icon: Package
  },
  {
    stage: 2,
    title: 'Pago verificado',
    desc: 'El equipo confirmó tu pago (Yape, Plin, transferencia o tarjeta).',
    icon: ShieldCheck
  },
  {
    stage: 3,
    title: 'Preparando envío',
    desc: 'Estamos empacando y validando tus productos en almacén.',
    icon: Clock
  },
  {
    stage: 4,
    title: 'En camino',
    desc: 'Tu paquete salió a ruta hacia la dirección indicada.',
    icon: Truck
  },
  {
    stage: 5,
    title: 'Entregado',
    desc: 'Pedido entregado correctamente al destinatario.',
    icon: CheckCircle2
  }
];

export default function Tracking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isLoggedIn } = useAuthentication();
  const logged = isLoggedIn();

  const initialCode = searchParams.get('code') || '';
  const [queryCode, setQueryCode] = useState(initialCode);
  const [order, setOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrderByCode = async (code) => {
    const clean = String(code || '').trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(
        `${baseUrl}/tracking/${encodeURIComponent(clean)}`
      );
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(
        err?.response?.data?.message ||
          `No encontramos un pedido con el código "${clean}".`
      );
    } finally {
      setLoading(false);
    }
  };

  // Cargar pedidos reales del usuario autenticado
  useEffect(() => {
    if (!logged) return;
    axios
      .get(`${baseUrl}/purchaseItems`, getConfigAuth())
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : [];
        // Agrupar por orderCode
        const seen = new Map();
        for (const r of rows) {
          const code = r.orderCode || `ORD-${String(r.id).padStart(6, '0')}`;
          if (!seen.has(code)) {
            seen.set(code, {
              orderCode: code,
              createdAt: r.createdAt,
              deliveryStage: r.deliveryStage || 1,
              paymentStatus: r.paymentStatus || 'pending_verification'
            });
          }
        }
        const list = Array.from(seen.values());
        setMyOrders(list);
        if (!initialCode && list.length > 0) {
          setQueryCode(list[0].orderCode);
          fetchOrderByCode(list[0].orderCode);
        }
      })
      .catch(() => {
        /* ignorar si expiró token */
      });
  }, [logged]);

  useEffect(() => {
    if (initialCode) {
      setQueryCode(initialCode);
      fetchOrderByCode(initialCode);
    }
  }, [initialCode]);

  const handleSearch = (e) => {
    e.preventDefault();
    const clean = queryCode.trim();
    if (!clean) return;
    setSearchParams({ code: clean });
    fetchOrderByCode(clean);
  };

  const selectOrder = (code) => {
    setQueryCode(code);
    setSearchParams({ code });
    fetchOrderByCode(code);
  };

  const currentStage = Number(order?.deliveryStage) || 1;
  const isPaid = order?.paymentStatus === 'paid' || order?.status === 'completed';

  return (
    <div className="tracking-wrap">
      <header className="tracking-hero">
        <span className="tracking-eyebrow">Seguimiento en tiempo real</span>
        <h1>Rastrea tu pedido</h1>
        <p>
          Consulta el estado real de tu compra y verificación de pago sincronizado directamente
          con el almacén y el panel de la tienda.
        </p>

        <form className="tracking-search" onSubmit={handleSearch}>
          <div className="tracking-search__input">
            <Search size={17} />
            <input
              type="text"
              placeholder="Ej. ORD-000012 o ORD-20261230-4821"
              value={queryCode}
              onChange={(e) => setQueryCode(e.target.value)}
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Buscando...' : 'Rastrear'}
          </button>
        </form>

        {logged && myOrders.length > 0 && (
          <div className="tracking-chips">
            <span>Tus pedidos recientes:</span>
            <div className="tracking-chips__list">
              {myOrders.slice(0, 6).map((o) => (
                <button
                  key={o.orderCode}
                  type="button"
                  className={`tracking-chip ${order?.orderCode === o.orderCode ? 'tracking-chip--active' : ''}`}
                  onClick={() => selectOrder(o.orderCode)}
                >
                  {o.orderCode}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {error && <div className="tracking-error">{error}</div>}

      {order ? (
        <div className="tracking-content">
          <section className="tracking-card">
            <div className="tracking-card__head">
              <div>
                <span className="tracking-label">Código de orden</span>
                <h2>{order.orderCode}</h2>
              </div>
              <div className="tracking-status-group">
                <span className={`tracking-pill ${isPaid ? 'tracking-pill--green' : 'tracking-pill--amber'}`}>
                  {isPaid ? 'Pago verificado' : 'Pago pendiente de verificación'}
                </span>
                <span className="tracking-pill tracking-pill--blue">
                  Etapa {currentStage} de 5
                </span>
              </div>
            </div>

            <div className="tracking-meta-grid">
              <div className="tracking-meta-item">
                <CreditCard size={16} />
                <div>
                  <span>Método de pago</span>
                  <strong>
                    {order.paymentMethod}
                    {order.paymentReference ? ` · Ref: ${order.paymentReference}` : ''}
                  </strong>
                </div>
              </div>
              <div className="tracking-meta-item">
                <MapPin size={16} />
                <div>
                  <span>Entrega</span>
                  <strong>{order.shippingAddress || 'Recojo en tienda / Por coordinar'}</strong>
                </div>
              </div>
              <div className="tracking-meta-item">
                <Package size={16} />
                <div>
                  <span>Total del pedido</span>
                  <strong>
                    S/ {Number(order.totalAmount || 0).toFixed(2)} ({order.totalItems}{' '}
                    {order.totalItems === 1 ? 'artículo' : 'artículos'})
                  </strong>
                </div>
              </div>
            </div>

            <ol className="tracking-timeline">
              {DELIVERY_STEPS.map((step) => {
                const Icon = step.icon;
                const done = currentStage >= step.stage;
                const active = currentStage === step.stage;
                return (
                  <li
                    key={step.stage}
                    className={`tracking-step ${done ? 'tracking-step--done' : ''} ${active ? 'tracking-step--active' : ''}`}
                  >
                    <span className="tracking-step__icon">
                      <Icon size={16} />
                    </span>
                    <div>
                      <strong>{step.title}</strong>
                      <p>{step.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="tracking-card">
            <h3 className="tracking-section-title">Productos en este pedido</h3>
            <div className="tracking-items">
              {order.items?.map((item) => (
                <div key={item.id} className="tracking-item">
                  <div className="tracking-item__img">
                    {item.product?.images?.[0]?.url ? (
                      <img src={item.product.images[0].url} alt={item.product?.title} />
                    ) : (
                      <span>📦</span>
                    )}
                  </div>
                  <div className="tracking-item__info">
                    <strong>{item.product?.title || 'Producto'}</strong>
                    <span>
                      Cantidad: {item.quantity} · S/ {Number(item.totalPrice).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        !loading &&
        !error && (
          <div className="tracking-empty">
            <Truck size={40} />
            <h3>Ingresa tu código de pedido</h3>
            <p>
              Cuando compras en la tienda te entregamos un código (como <code>ORD-000012</code>)
              para seguir cada etapa desde el pago hasta la entrega.
            </p>
            {!logged && (
              <Link to="/login" className="tracking-login-btn">
                Inicia sesión para ver tus pedidos automáticamente
              </Link>
            )}
          </div>
        )
      )}
    </div>
  );
}