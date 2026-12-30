import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Banknote,
  Building2,
  Check,
  Copy,
  CreditCard,
  Smartphone,
  Wallet
} from 'lucide-react';
import { baseUrl } from '../../services/constants';
import './styles/CartPayment.css';

const DEFAULT_METHODS = [
  {
    id: 'Yape',
    name: 'Yape',
    type: 'wallet',
    description: 'Pago instantáneo escaneando QR o al número Yape',
    accountLabel: 'Número Yape',
    accountValue: '+51 900 001 090',
    requiresReference: true
  },
  {
    id: 'Plin',
    name: 'Plin',
    type: 'wallet',
    description: 'Sin comisiones desde BBVA, Interbank o Scotiabank',
    accountLabel: 'Número Plin',
    accountValue: '+51 900 001 090',
    requiresReference: true
  },
  {
    id: 'Transferencia',
    name: 'Transferencia Bancaria',
    type: 'bank',
    description: 'Depósito o transferencia BCP / CCI interbancario',
    accountLabel: 'Cuenta BCP Soles',
    accountValue: '123-4567890-0-12 · CCI 00212345678901234567',
    requiresReference: true
  },
  {
    id: 'Tarjeta',
    name: 'Tarjeta (Visa / Mastercard)',
    type: 'card',
    description: 'Débito o crédito con confirmación inmediata (Culqi / Mercado Pago)',
    accountLabel: 'Pasarela Segura',
    accountValue: 'Visa · Mastercard · Amex',
    requiresReference: false
  },
  {
    id: 'Contra Entrega',
    name: 'Pago Contra Entrega',
    type: 'cod',
    description: 'Paga en efectivo o Yape al recibir tu pedido',
    accountLabel: 'Al recibir',
    accountValue: 'Efectivo o Yape en puerta',
    requiresReference: false
  }
];

const METHOD_ICONS = {
  Yape: Smartphone,
  Plin: Wallet,
  Transferencia: Building2,
  Tarjeta: CreditCard,
  'Contra Entrega': Banknote
};

const CartPayment = ({
  paymentMethod,
  onChangePaymentMethod,
  paymentReference,
  onChangePaymentReference,
  shippingAddress,
  onChangeShippingAddress,
  totalPrice = 0
}) => {
  const [methods, setMethods] = useState(DEFAULT_METHODS);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    axios
      .get(`${baseUrl}/payments/methods`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setMethods(res.data.filter((m) => m.enabled !== false));
        }
      })
      .catch(() => {
        // Mantiene catálogo por defecto si no hay conexión
      });
  }, []);

  const active = methods.find((m) => m.id === paymentMethod) || methods[0];

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <section className="payment-card">
      <div className="payment-card__header">
        <h3>Método de pago</h3>
        <span>Elige cómo deseas pagar tus S/ {Number(totalPrice).toFixed(2)}</span>
      </div>

      <div className="payment-grid">
        {methods.map((method) => {
          const Icon = METHOD_ICONS[method.id] || CreditCard;
          const isSelected = method.id === active?.id;
          return (
            <button
              key={method.id}
              type="button"
              className={`payment-option ${isSelected ? 'payment-option--active' : ''}`}
              onClick={() => onChangePaymentMethod(method.id)}
            >
              <span className="payment-option__icon">
                <Icon size={18} />
              </span>
              <span className="payment-option__text">
                <strong>{method.name}</strong>
                <small>{method.description}</small>
              </span>
              <span className="payment-option__radio" aria-hidden="true">
                {isSelected && <Check size={12} />}
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="payment-details">
          <div className="payment-details__row">
            <div>
              <span className="payment-details__label">{active.accountLabel}</span>
              <strong className="payment-details__value">{active.accountValue}</strong>
            </div>
            {(active.type === 'wallet' || active.type === 'bank') && (
              <button
                type="button"
                className="payment-copy-btn"
                onClick={() => handleCopy(active.accountValue)}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            )}
          </div>

          {active.requiresReference && (
            <label className="payment-field">
              <span>N° de operación / comprobante (opcional al reservar)</span>
              <input
                type="text"
                placeholder={`Ej. Código de operación ${active.name}`}
                value={paymentReference}
                onChange={(e) => onChangePaymentReference(e.target.value)}
              />
            </label>
          )}

          {active.type === 'card' && (
            <p className="payment-hint">
              Pago validado automáticamente al confirmar el pedido. Listo para conectar con
              Culqi, Mercado Pago o Izipay.
            </p>
          )}

          {active.type === 'cod' && (
            <p className="payment-hint">
              No pagas nada ahora. Coordinaremos la entrega y podrás abonar al recibir tu compra.
            </p>
          )}
        </div>
      )}

      <label className="payment-field">
        <span>Dirección de entrega o recojo en tienda</span>
        <input
          type="text"
          placeholder="Ej. Av. Arequipa 1250, Lima · o deja vacío para recojo en tienda"
          value={shippingAddress}
          onChange={(e) => onChangeShippingAddress(e.target.value)}
        />
      </label>
    </section>
  );
};

export default CartPayment;