import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    ArrowLeft,
    Eye,
    EyeOff,
    Lock,
    Mail,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Truck,
    User
} from "lucide-react";
import useAuthentication from "../hooks/useAuthentication";
import "./styles/Auth.css";

const GoogleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.85z"
        />
        <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24z"
        />
        <path
            fill="#FBBC05"
            d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l3.99-3.1z"
        />
        <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1c.95-2.84 3.6-4.96 6.72-4.96z"
        />
    </svg>
);

const GithubIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
);

const Register = () => {
    const location = useLocation();
    const cart = useSelector((states) => states.cart);
    const redirectTo = location.state?.from || "/";
    const fromCheckout = location.state?.reason === "checkout";
    const guestItemCount = cart?.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0) || 0;

    const { createNewUser, startGoogleOAuth, startGithubOAuth, loading, error } =
        useAuthentication();

    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            gender: "OTHER"
        }
    });

    const submit = async (data) => {
        await createNewUser(data, redirectTo);
    };

    return (
        <div className="auth-page">
            <div className="auth-shell">
                <aside className="auth-aside">
                    <Link to="/" className="auth-brand">
                        <span className="auth-brand__mark">
                            <ShoppingBag size={18} />
                        </span>
                        Store Online
                    </Link>

                    <div className="auth-aside__copy">
                        <h1 className="auth-aside__title">
                            Crea tu cuenta y compra sin complicaciones.
                        </h1>
                        <p className="auth-aside__desc">
                            Guarda tu carrito entre dispositivos, sigue tus pedidos en tiempo real y
                            disfruta de una experiencia de compra rápida y segura.
                        </p>

                        <div className="auth-perks">
                            <div className="auth-perk">
                                <span className="auth-perk__icon">
                                    <ShoppingBag size={16} />
                                </span>
                                <div>
                                    <strong>Tu carrito siempre contigo</strong>
                                    <span>
                                        Conservamos automáticamente los productos que añadiste antes de registrarte.
                                    </span>
                                </div>
                            </div>
                            <div className="auth-perk">
                                <span className="auth-perk__icon">
                                    <ShieldCheck size={16} />
                                </span>
                                <div>
                                    <strong>Protección del comprador</strong>
                                    <span>Reembolso garantizado si tu pedido no llega como esperabas.</span>
                                </div>
                            </div>
                            <div className="auth-perk">
                                <span className="auth-perk__icon">
                                    <Truck size={16} />
                                </span>
                                <div>
                                    <strong>Seguimiento en vivo</strong>
                                    <span>Consulta el estado de cada compra desde tu panel.</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="auth-aside__footer">
                        Acceso protegido con encriptación y autenticación OAuth 2.0
                    </div>
                </aside>

                <main className="auth-panel">
                    <Link to="/" className="auth-back">
                        <ArrowLeft size={15} /> Volver a la tienda
                    </Link>

                    <header className="auth-header">
                        <h2 className="auth-title">Crear cuenta</h2>
                        <p className="auth-subtitle">
                            Regístrate con Google, GitHub o completa tus datos para empezar.
                        </p>
                    </header>

                    {(fromCheckout || guestItemCount > 0) && (
                        <div className="auth-cart-banner">
                            <Sparkles size={17} />
                            <span>
                                Tienes <strong>{guestItemCount}</strong>{" "}
                                {guestItemCount === 1 ? "producto" : "productos"} en tu carrito. Al
                                crear tu cuenta se mantendrán intactos para finalizar tu compra.
                            </span>
                        </div>
                    )}

                    {error && <div className="auth-alert auth-alert--error">{error}</div>}

                    <div className="auth-socials">
                        <button
                            type="button"
                            className="auth-social-btn"
                            onClick={() => startGoogleOAuth(redirectTo)}
                            disabled={loading}
                        >
                            <GoogleIcon />
                            Google
                        </button>
                        <button
                            type="button"
                            className="auth-social-btn"
                            onClick={() => startGithubOAuth(redirectTo)}
                            disabled={loading}
                        >
                            <GithubIcon />
                            GitHub
                        </button>
                    </div>

                    <div className="auth-divider">
                        <span>o regístrate con tu correo</span>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
                        <div className="auth-row">
                            <div className="auth-field">
                                <label htmlFor="firstName">Nombre</label>
                                <div className="auth-input-wrap">
                                    <span className="auth-input-icon">
                                        <User size={16} />
                                    </span>
                                    <input
                                        id="firstName"
                                        type="text"
                                        placeholder="Ej. Carlos"
                                        className={`auth-input ${errors.firstName ? "auth-input--invalid" : ""}`}
                                        {...register("firstName", {
                                            required: "Ingresa tu nombre"
                                        })}
                                    />
                                </div>
                                {errors.firstName && (
                                    <span className="auth-field-error">{errors.firstName.message}</span>
                                )}
                            </div>

                            <div className="auth-field">
                                <label htmlFor="lastName">Apellido</label>
                                <div className="auth-input-wrap">
                                    <input
                                        id="lastName"
                                        type="text"
                                        placeholder="Ej. Mendoza"
                                        className={`auth-input auth-input--no-icon ${errors.lastName ? "auth-input--invalid" : ""}`}
                                        {...register("lastName", {
                                            required: "Ingresa tu apellido"
                                        })}
                                    />
                                </div>
                                {errors.lastName && (
                                    <span className="auth-field-error">{errors.lastName.message}</span>
                                )}
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="email">Correo electrónico</label>
                            <div className="auth-input-wrap">
                                <span className="auth-input-icon">
                                    <Mail size={16} />
                                </span>
                                <input
                                    id="email"
                                    type="email"
                                    placeholder="tu@correo.com"
                                    className={`auth-input ${errors.email ? "auth-input--invalid" : ""}`}
                                    {...register("email", {
                                        required: "Ingresa tu correo electrónico",
                                        pattern: {
                                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                            message: "Formato de correo inválido"
                                        }
                                    })}
                                />
                            </div>
                            {errors.email && (
                                <span className="auth-field-error">{errors.email.message}</span>
                            )}
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Contraseña</label>
                            <div className="auth-input-wrap">
                                <span className="auth-input-icon">
                                    <Lock size={16} />
                                </span>
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Mínimo 6 caracteres"
                                    className={`auth-input auth-input--password ${errors.password ? "auth-input--invalid" : ""}`}
                                    {...register("password", {
                                        required: "Crea una contraseña",
                                        minLength: {
                                            value: 6,
                                            message: "Debe tener al menos 6 caracteres"
                                        }
                                    })}
                                />
                                <button
                                    type="button"
                                    className="auth-pass-toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                            {errors.password && (
                                <span className="auth-field-error">{errors.password.message}</span>
                            )}
                        </div>

                        <div className="auth-field">
                            <label>Género</label>
                            <div className="auth-gender-grid">
                                <label className="auth-gender-option">
                                    <input {...register("gender")} type="radio" value="MALE" />
                                    <span className="auth-gender-pill">Masculino</span>
                                </label>
                                <label className="auth-gender-option">
                                    <input {...register("gender")} type="radio" value="FEMALE" />
                                    <span className="auth-gender-pill">Femenino</span>
                                </label>
                                <label className="auth-gender-option">
                                    <input {...register("gender")} type="radio" value="OTHER" />
                                    <span className="auth-gender-pill">Otro</span>
                                </label>
                            </div>
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? "Creando cuenta..." : "Crear cuenta"}
                        </button>
                    </form>

                    <div className="auth-footer">
                        ¿Ya tienes una cuenta?
                        <Link to="/login" state={location.state}>
                            Inicia sesión
                        </Link>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Register;
