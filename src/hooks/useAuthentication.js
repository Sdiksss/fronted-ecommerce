import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { baseUrl, googleClientId, githubClientId } from "../services/constants";
import { syncGuestCartThunk, resetCartOnLogoutThunk } from "../store/slices/cart.slice";

const useAuthentication = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const extractErrorMessage = (err, fallback) => {
        const data = err?.response?.data;
        if (typeof data === "string" && data.trim()) return data;
        if (data?.message) return data.message;
        if (data && typeof data === "object") {
            const firstMsg = Object.values(data).find((v) => typeof v === "string");
            if (firstMsg) return firstMsg;
        }
        return fallback;
    };

    const completeAuth = async (user, token, redirectTo = "/") => {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        await dispatch(syncGuestCartThunk());
        navigate(redirectTo, { replace: true });
    };

    const loginUser = async (data, redirectTo = "/") => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.post(`${baseUrl}/users/login`, data);
            await completeAuth(res.data.user, res.data.token, redirectTo);
            return { success: true };
        } catch (err) {
            const message = extractErrorMessage(
                err,
                "Credenciales incorrectas. Verifica tu correo y contraseña."
            );
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const createNewUser = async (data, redirectTo = "/") => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.post(`${baseUrl}/users`, data);
            if (res.data?.token) {
                const { token, ...userFields } = res.data;
                await completeAuth(userFields, token, redirectTo);
                return { success: true };
            }
            // Fallback si el backend devuelve solo el usuario sin token
            const loginRes = await axios.post(`${baseUrl}/users/login`, {
                email: data.email,
                password: data.password
            });
            await completeAuth(loginRes.data.user, loginRes.data.token, redirectTo);
            return { success: true };
        } catch (err) {
            const message = extractErrorMessage(
                err,
                "No se pudo crear tu cuenta. Revisa los datos e intenta nuevamente."
            );
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const loginWithGoogle = async ({ credential, accessToken }, redirectTo = "/") => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.post(`${baseUrl}/users/oauth/google`, {
                credential,
                accessToken
            });
            await completeAuth(res.data.user, res.data.token, redirectTo);
            return { success: true };
        } catch (err) {
            const message = extractErrorMessage(
                err,
                "No se pudo autenticar con Google. Intenta de nuevo."
            );
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const startGoogleOAuth = (redirectTo = "/") => {
        setError("");
        if (!googleClientId) {
            setError(
                "Google OAuth requiere configurar VITE_GOOGLE_CLIENT_ID en las variables de entorno del frontend y GOOGLE_CLIENT_ID en el backend."
            );
            return;
        }
        if (!window.google?.accounts?.oauth2) {
            setError(
                "El SDK de Google aún está cargando. Espera un segundo e intenta nuevamente."
            );
            return;
        }
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: googleClientId,
            scope: "openid email profile",
            callback: (tokenResponse) => {
                if (tokenResponse?.error) {
                    setError("Inicio de sesión con Google cancelado o denegado.");
                    return;
                }
                if (tokenResponse?.access_token) {
                    loginWithGoogle({ accessToken: tokenResponse.access_token }, redirectTo);
                }
            }
        });
        tokenClient.requestAccessToken();
    };

    const startGithubOAuth = (redirectTo = "/") => {
        setError("");
        if (!githubClientId) {
            setError(
                "GitHub OAuth requiere configurar VITE_GITHUB_CLIENT_ID en el frontend y GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET en el backend."
            );
            return;
        }
        sessionStorage.setItem("oauth_redirect", redirectTo);
        const redirectUri = `${window.location.origin}/`;
        const params = new URLSearchParams({
            client_id: githubClientId,
            redirect_uri: redirectUri,
            scope: "read:user user:email",
            state: "github_oauth"
        });
        window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`;
    };

    const loginWithGithubCode = async (code) => {
        setLoading(true);
        setError("");
        const redirectTo = sessionStorage.getItem("oauth_redirect") || "/";
        sessionStorage.removeItem("oauth_redirect");
        try {
            const redirectUri = `${window.location.origin}/`;
            const res = await axios.post(`${baseUrl}/users/oauth/github`, {
                code,
                redirectUri
            });
            await completeAuth(res.data.user, res.data.token, redirectTo);
            return { success: true };
        } catch (err) {
            const message = extractErrorMessage(
                err,
                "No se pudo completar el inicio de sesión con GitHub."
            );
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const isLoggedIn = () => Boolean(localStorage.getItem("token"));

    const getUserFromStorage = () => {
        try {
            const user = localStorage.getItem("user");
            return user ? JSON.parse(user) : null;
        } catch {
            return null;
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        dispatch(resetCartOnLogoutThunk());
        navigate("/");
    };

    return {
        loginUser,
        createNewUser,
        loginWithGoogle,
        startGoogleOAuth,
        startGithubOAuth,
        loginWithGithubCode,
        isLoggedIn,
        getUserFromStorage,
        logout,
        loading,
        error,
        setError
    };
};

export default useAuthentication;