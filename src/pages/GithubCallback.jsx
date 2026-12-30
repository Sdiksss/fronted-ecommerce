import React, { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useAuthentication from "../hooks/useAuthentication";
import "./styles/Auth.css";

const GithubCallback = () => {
    const [searchParams] = useSearchParams();
    const { loginWithGithubCode, error, loading } = useAuthentication();
    const calledRef = useRef(false);

    useEffect(() => {
        const code = searchParams.get("code");
        if (code && !calledRef.current) {
            calledRef.current = true;
            loginWithGithubCode(code);
        }
    }, [searchParams]);

    const code = searchParams.get("code");

    return (
        <div className="auth-page">
            <div className="auth-callback-card">
                <h2>Conectando con GitHub</h2>
                {!code ? (
                    <>
                        <p className="auth-alert auth-alert--error">
                            No se recibió el código de autorización de GitHub.
                        </p>
                        <Link to="/login" className="auth-submit-btn">
                            Volver a iniciar sesión
                        </Link>
                    </>
                ) : error ? (
                    <>
                        <p className="auth-alert auth-alert--error">{error}</p>
                        <Link to="/login" className="auth-submit-btn">
                            Intentar de nuevo
                        </Link>
                    </>
                ) : (
                    <p className="auth-subtitle">
                        {loading
                            ? "Verificando tu cuenta y sincronizando tu carrito..."
                            : "Redirigiendo a la tienda..."}
                    </p>
                )}
            </div>
        </div>
    );
};

export default GithubCallback;
