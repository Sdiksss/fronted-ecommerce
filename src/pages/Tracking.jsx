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
  Star,
  Truck,
  XCircle
} from 'lucide-react';
import { baseUrl } from '../services/constants';
import getConfigAuth from '../utils/getConfigAuth';
import useAuthentication from '../hooks/useAuthentication';
import { safeImageUrl } from '../utils/safeImageUrl';
import './styles/Tracking.css';

const DELIVERY_STEPS = [
  { stage: 1, short: 'Registrado', title: 'Pedido registrado', icon: Package },
  { stage: 2, short: 'Aprobado', title: 'Pago verificado', icon: ShieldCheck },
  { stage: 3, short: 'Preparando', title: 'Preparando envío', icon: Clock },
  { stage: 4, short: 'En camino', title: 'En camino', icon: Truck },
  { stage: 5, short: 'Entregado', title: 'Entregado', icon: CheckCircle2 }
];

const STAGE_STATUS_TEXT = {
  0: 'Pedido cancelado',
  1: 'Esperando verificación de pago',
  2: 'Pago aprobado · En cola de almacén',
  3: 'Empacando tu pedido',
  4: 'En ruta hacia tu dirección',
  5: 'Entregado con éxito'
};

export default function Tracking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isLoggedIn } = useAuthentication();
  const logged = isLoggedIn();

  const initialCode = searchParams.get('code') || '';
  const [queryCode, setQueryCode] = useState(initialCode);
  const [showLookup, setShowLookup] = useState(!logged || Boolean(initialCode));
  const [selectedOrder, setSelectedOrder] = useState(null);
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
      setSelectedOrder(res.data);
    } catch (err) {
      setSelectedOrder(null);
      setError(
        err?.response?.data?.message ||
          `No encontramos un pedido con el código "${clean}".`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!logged) return;
    setLoading(true);
    axios
      .get(`${baseUrl}/purchaseItems`, getConfigAuth())
      .then((res) => {
        const rows = Array.isArray(res.data) ? res.data : [];
        const grouped = new Map();
        for (const r of rows) {
          const code = r.orderCode || `ORD-${String(r.id).padStart(6, '0')}`;
          if (!grouped.has(code)) {
            grouped.set(code, {
              orderCode: code,
              status: r.status || 'pending',
              paymentMethod: r.paymentMethod || 'Yape',
              paymentStatus: r.paymentStatus || 'pending_verification',
              paymentReference: r.paymentReference || null,
              shippingAddress: r.shippingAddress || 'Recojo en tienda / Por coordinar',
              deliveryStage: r.status === 'cancelled' ? 0 : (Number(r.deliveryStage) || 1),
              createdAt: r.createdAt,
              totalAmount: 0,
              totalItems: 0,
              items: []
            });
          }
          const ord = grouped.get(code);
          ord.totalAmount += Number(r.totalPrice) || 0;
          ord.totalItems += Number(r.quantity) || 1;
          ord.items.push({
            id: r.id,
            quantity: Number(r.quantity) || 1,
            totalPrice: Number(r.totalPrice) || 0,
            product: r.product
          });
        }
        const list = Array.from(grouped.values());
        setMyOrders(list);

        if (initialCode) {
          const match = list.find(
            (o) => o.orderCode.toUpperCase() === initialCode.toUpperCase()
          );
          if (match) {
            setSelectedOrder(match);
          } else {
            fetchOrderByCode(initialCode);
          }
        } else if (list.length > 0) {
          setSelectedOrder(list[0]);
        }
      })
      .catch(() => {
        /* ignorar si expiró sesión */
      })
      .finally(() => setLoading(false));
  }, [logged]);

  useEffect(() => {
    if (initialCode && !logged) {
      fetchOrderByCode(initialCode);
    }
  }, [initialCode, logged]);

  const handleSearch = (e) => {
    e.preventDefault();
    const clean = queryCode.trim();
    if (!clean) return;
    setSearchParams({ code: clean });
    fetchOrderByCode(clean);
  };

  const handlePickOrder = (ord) => {
    setSelectedOrder(ord);
    setError('');
    setSearchParams({ code: ord.orderCode });
  };

  const isCancelled = selectedOrder?.status === 'cancelled';
  const currentStage = isCancelled ? 0 : (Number(selectedOrder?.deliveryStage) || 1);
  const isPaid =
    selectedOrder?.paymentStatus === 'paid' || selectedOrder?.status === 'completed';
  const progressPercent = isCancelled
    ? 0
    : Math.min(100, Math.max(10, ((currentStage - 1) / 4) * 100));

  return (
    <div className="trk-page">
      {/* Encabezado limpio y compacto */}
      <header className="trk-top">
        <div>
          <h1>Seguimiento de tus pedidos</h1>
          <p>Visualiza en tiempo real dónde está tu compra y cuándo llega.</p>
        </div>
        <button
          type="button"
          className="trk-lookup-toggle"
          onClick={() => setShowLookup((v) => !v)}
        >
          <Search size={15} />
          {showLookup ? 'Ocultar buscador' : 'Buscar por código'}
        </button>
      </header>

      {showLookup && (
        <form className="trk-searchbar" onSubmit={handleSearch}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Ingresa un código de orden (ej. ORD-000003)"
            value={queryCode}
            onChange={(e) => setQueryCode(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>
      )}

      {error && <div className="trk-error">{error}</div>}

      {/* Tarjetas visuales de pedidos con foto del producto (estilo Mercado Libre / Amazon) */}
      {logged && myOrders.length > 0 && (
        <section className="trk-orders-strip">
          <span className="trk-section-label">Tus pedidos ({myOrders.length})</span>
          <div className="trk-orders-scroll">
            {myOrders.map((ord) => {
              const firstProd = ord.items[0]?.product;
              const img = safeImageUrl(firstProd?.images?.[0]?.url);
              const cancelled = ord.status === 'cancelled';
              const stage = cancelled ? 0 : (Number(ord.deliveryStage) || 1);
              const active = selectedOrder?.orderCode === ord.orderCode;
              return (
                <button
                  key={ord.orderCode}
                  type="button"
                  className={`trk-mini-card ${active ? 'trk-mini-card--active' : ''} ${cancelled ? 'trk-mini-card--cancelled' : ''}`}
                  onClick={() => handlePickOrder(ord)}
                >
                  <div className="trk-mini-card__thumb">
                    {img ? (
                      <img src={img} alt={firstProd?.title || 'Producto'} />
                    ) : (
                      <Package size={22} />
                    )}
                  </div>
                  <div className="trk-mini-card__body">
                    <strong>{firstProd?.title || ord.orderCode}</strong>
                    <span className="trk-mini-card__sub">
                      {ord.totalItems} {ord.totalItems === 1 ? 'ud' : 'uds'} · S/{' '}
                      {Number(ord.totalAmount).toFixed(2)}
                    </span>
                    <div className="trk-mini-card__bar">
                      <span
                        className={cancelled ? 'is-cancelled' : ''}
                        style={{ width: cancelled ? '100%' : `${(stage / 5) * 100}%` }}
                      />
                    </div>
                    <small className={cancelled ? 'trk-text-red' : ''}>
                      {STAGE_STATUS_TEXT[stage] || 'En proceso'}
                    </small>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Detalle visual del pedido seleccionado */}
      {selectedOrder ? (
        <section className="trk-detail">
          {/* Hero del producto arriba del tracker */}
          <div className="trk-detail__hero">
            <div className="trk-detail__products">
              {selectedOrder.items?.map((item) => {
                const img = safeImageUrl(item.product?.images?.[0]?.url);
                return (
                  <div key={item.id} className="trk-prod-row">
                    <Link
                      to={item.product?.id ? `/product/${item.product.id}` : '/'}
                      className="trk-prod-row__img"
                    >
                      {img ? (
                        <img src={img} alt={item.product?.title || 'Producto'} />
                      ) : (
                        <Package size={26} />
                      )}
                    </Link>
                    <div className="trk-prod-row__info">
                      <Link
                        to={item.product?.id ? `/product/${item.product.id}` : '/'}
                        className="trk-prod-row__title"
                      >
                        {item.product?.title || 'Producto'}
                      </Link>
                      <span>
                        {item.quantity} {item.quantity === 1 ? 'unidad' : 'unidades'} ·{' '}
                        <strong>S/ {Number(item.totalPrice).toFixed(2)}</strong>
                      </span>
                      {!isCancelled && item.product?.id && (
                        <Link
                          to={`/product/${item.product.id}`}
                          className="trk-rate-link"
                        >
                          <Star size={13} /> Calificar producto
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="trk-detail__status-box">
              <span className="trk-order-code">{selectedOrder.orderCode}</span>
              <h2 className={isCancelled ? 'trk-text-red' : ''}>
                {STAGE_STATUS_TEXT[currentStage]}
              </h2>
              <div className="trk-pills">
                {isCancelled ? (
                  <span className="trk-pill trk-pill--red">
                    <XCircle size={13} /> Cancelado
                  </span>
                ) : (
                  <span
                    className={`trk-pill ${isPaid ? 'trk-pill--green' : 'trk-pill--amber'}`}
                  >
                    {isPaid ? 'Pago aprobado' : 'Pago por verificar'}
                  </span>
                )}
                <span className="trk-pill trk-pill--slate">
                  <CreditCard size={13} /> {selectedOrder.paymentMethod}
                </span>
              </div>
            </div>
          </div>

          {/* Barra visual de progreso de 5 etapas */}
          {isCancelled ? (
            <div className="trk-cancelled-banner">
              <XCircle size={22} />
              <div>
                <strong>Este pedido fue cancelado</strong>
                <p>
                  El stock fue liberado automáticamente. Si tienes alguna consulta, contáctanos
                  indicando el código {selectedOrder.orderCode}.
                </p>
              </div>
            </div>
          ) : (
            <div className="trk-stepper">
              <div className="trk-stepper__track">
                <div
                  className="trk-stepper__fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="trk-stepper__nodes">
                {DELIVERY_STEPS.map((step) => {
                  const Icon = step.icon;
                  const done = currentStage > step.stage;
                  const active = currentStage === step.stage;
                  return (
                    <div
                      key={step.stage}
                      className={`trk-node ${done ? 'trk-node--done' : ''} ${active ? 'trk-node--active' : ''}`}
                    >
                      <span className="trk-node__dot">
                        <Icon size={16} />
                      </span>
                      <strong>{step.short}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Metadatos de entrega y resumen */}
          <div className="trk-meta">
            <div className="trk-meta__item">
              <MapPin size={16} />
              <div>
                <span>Dirección / Entrega</span>
                <strong>
                  {selectedOrder.shippingAddress || 'Recojo en tienda / Por coordinar'}
                </strong>
              </div>
            </div>
            <div className="trk-meta__item">
              <CreditCard size={16} />
              <div>
                <span>Total pagado</span>
                <strong>
                  S/ {Number(selectedOrder.totalAmount || 0).toFixed(2)} (
                  {selectedOrder.paymentMethod})
                </strong>
              </div>
            </div>
          </div>
        </section>
      ) : (
        !loading &&
        !error && (
          <div className="trk-empty">
            <Truck size={42} />
            <h3>Aún no tienes pedidos en seguimiento</h3>
            <p>
              Cuando realices una compra podrás ver aquí en tiempo real cada etapa desde la
              aprobación del pago hasta la entrega.
            </p>
            {!logged ? (
              <Link to="/login" className="trk-primary-btn">
                Inicia sesión para ver tus pedidos
              </Link>
            ) : (
              <Link to="/" className="trk-primary-btn">
                Explorar productos
              </Link>
            )}
          </div>
        )
      )}
    </div>
  );
}