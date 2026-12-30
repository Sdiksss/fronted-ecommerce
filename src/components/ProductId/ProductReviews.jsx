import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, MessageSquare, ShieldCheck, Star } from 'lucide-react';
import { baseUrl } from '../../services/constants';
import getConfigAuth from '../../utils/getConfigAuth';
import useAuthentication from '../../hooks/useAuthentication';
import './styles/ProductReviews.css';

const ProductReviews = ({ productId, onStatsChange }) => {
    const { isLoggedIn } = useAuthentication();
    const logged = isLoggedIn();

    const [data, setData] = useState({
        average: 0,
        count: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        canReview: false,
        userReview: null,
        reviews: []
    });
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', message: '' });

    const loadReviews = async () => {
        if (!productId) return;
        setLoading(true);
        try {
            const config = logged ? getConfigAuth() : undefined;
            const res = await axios.get(`${baseUrl}/products/${productId}/reviews`, config);
            setData(res.data);
            if (res.data.userReview) {
                setRating(Number(res.data.userReview.rating) || 5);
                setComment(res.data.userReview.comment || '');
            }
            if (onStatsChange) {
                onStatsChange({
                    average: res.data.average || 0,
                    count: res.data.count || 0
                });
            }
        } catch (err) {
            console.error('Error cargando valoraciones:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, [productId, logged]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFeedback({ type: '', message: '' });
        try {
            await axios.post(
                `${baseUrl}/products/${productId}/reviews`,
                { rating, comment },
                getConfigAuth()
            );
            setFeedback({
                type: 'success',
                message: data.userReview
                    ? 'Tu valoración fue actualizada.'
                    : '¡Gracias por valorar este producto!'
            });
            await loadReviews();
        } catch (err) {
            setFeedback({
                type: 'error',
                message:
                    err?.response?.data?.message || 'No se pudo guardar tu valoración.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const activeStars = hoverRating || rating;

    return (
        <section id="reviews" className="reviews-box">
            <header className="reviews-header">
                <div>
                    <h2>Opiniones del producto</h2>
                    <p>Solo clientes que compraron este artículo pueden calificarlo.</p>
                </div>
            </header>

            <div className="reviews-layout">
                {/* Resumen numérico + barras de distribución */}
                <div className="reviews-summary">
                    <div className="reviews-score">
                        <strong>{data.count > 0 ? Number(data.average).toFixed(1) : '—'}</strong>
                        <div>
                            <div className="reviews-stars-static">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                        key={s}
                                        size={16}
                                        fill={data.average >= s ? '#f59e0b' : 'none'}
                                        color="#f59e0b"
                                    />
                                ))}
                            </div>
                            <span>
                                {data.count}{' '}
                                {data.count === 1 ? 'calificación' : 'calificaciones'}
                            </span>
                        </div>
                    </div>

                    <div className="reviews-bars">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const c = data.distribution?.[star] || 0;
                            const pct = data.count ? Math.round((c / data.count) * 100) : 0;
                            return (
                                <div key={star} className="reviews-bar-row">
                                    <span>{star} ★</span>
                                    <div className="reviews-bar-track">
                                        <div style={{ width: `${pct}%` }} />
                                    </div>
                                    <small>{c}</small>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Formulario (solo compradores verificados) */}
                <div className="reviews-form-panel">
                    {!logged ? (
                        <div className="reviews-gate">
                            <ShieldCheck size={22} />
                            <div>
                                <strong>¿Ya compraste este producto?</strong>
                                <p>Inicia sesión para dejar tu calificación y comentario.</p>
                                <Link
                                    to="/login"
                                    state={{ from: `/product/${productId}` }}
                                    className="reviews-login-link"
                                >
                                    Iniciar sesión
                                </Link>
                            </div>
                        </div>
                    ) : !data.canReview ? (
                        <div className="reviews-gate">
                            <ShieldCheck size={22} />
                            <div>
                                <strong>Valoraciones verificadas</strong>
                                <p>
                                    Cuando compres este producto podrás calificarlo aquí con estrellas
                                    y tu experiencia.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <form className="reviews-form" onSubmit={handleSubmit}>
                            <h3>
                                {data.userReview
                                    ? 'Actualiza tu valoración'
                                    : 'Califica tu compra'}
                            </h3>

                            <div className="reviews-star-picker">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onMouseEnter={() => setHoverRating(s)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(s)}
                                        aria-label={`${s} estrellas`}
                                    >
                                        <Star
                                            size={26}
                                            fill={activeStars >= s ? '#f59e0b' : 'none'}
                                            color="#f59e0b"
                                        />
                                    </button>
                                ))}
                                <span>{rating} de 5</span>
                            </div>

                            <textarea
                                rows="3"
                                placeholder="Cuéntanos qué te pareció la calidad, entrega o funcionamiento..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />

                            {feedback.message && (
                                <p
                                    className={`reviews-feedback reviews-feedback--${feedback.type}`}
                                >
                                    {feedback.message}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="reviews-submit"
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Guardando...'
                                    : data.userReview
                                      ? 'Actualizar valoración'
                                      : 'Publicar valoración'}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* Lista de comentarios reales */}
            <div className="reviews-list">
                {loading ? (
                    <p className="reviews-empty-msg">Cargando opiniones...</p>
                ) : data.reviews.length === 0 ? (
                    <div className="reviews-empty-msg">
                        <MessageSquare size={22} />
                        <span>Todavía no hay valoraciones para este producto.</span>
                    </div>
                ) : (
                    data.reviews.map((rev) => (
                        <article key={rev.id} className="review-item">
                            <div className="review-item__top">
                                <div>
                                    <strong>{rev.authorName}</strong>
                                    <span className="review-verified">
                                        <CheckCircle2 size={13} /> Compra verificada
                                    </span>
                                </div>
                                <small>
                                    {new Date(rev.createdAt).toLocaleDateString('es-PE', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric'
                                    })}
                                </small>
                            </div>
                            <div className="reviews-stars-static">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                        key={s}
                                        size={14}
                                        fill={rev.rating >= s ? '#f59e0b' : 'none'}
                                        color="#f59e0b"
                                    />
                                ))}
                            </div>
                            {rev.comment && <p className="review-item__comment">{rev.comment}</p>}
                        </article>
                    ))
                )}
            </div>
        </section>
    );
};

export default ProductReviews;
