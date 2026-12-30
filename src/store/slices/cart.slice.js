import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import getConfigAuth from "../../utils/getConfigAuth";
import { baseUrl } from "../../services/constants";

const GUEST_CART_KEY = "guest_cart";

const isAuthenticated = () => Boolean(localStorage.getItem("token"));

export const readGuestCart = () => {
    try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const writeGuestCart = (items) => {
    try {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch (err) {
        console.warn("No se pudo guardar el carrito local:", err);
    }
};

export const clearGuestCart = () => {
    try {
        localStorage.removeItem(GUEST_CART_KEY);
    } catch {
        /* ignore */
    }
};

const normalizeCartItem = (item) => ({
    ...item,
    quantity: Math.max(1, Number(item.quantity) || 1),
    productId: item.productId ?? item.product?.id
});

const cartSlice = createSlice({
    name: "cart",
    initialState: readGuestCart(),
    reducers: {
        setCartGlobal: (_state, action) =>
            Array.isArray(action.payload) ? action.payload.map(normalizeCartItem) : [],
        addProductCartG: (state, action) => [...state, normalizeCartItem(action.payload)],
        updateProductCartG: (state, action) =>
            state.map((prod) =>
                prod.id === action.payload.id ? normalizeCartItem(action.payload) : prod
            ),
        deleteProductCartG: (state, action) =>
            state.filter((prod) => prod.id !== action.payload)
    }
});

export const {
    setCartGlobal,
    addProductCartG,
    deleteProductCartG,
    updateProductCartG
} = cartSlice.actions;

export default cartSlice.reducer;

// --- Thunks ---

export const getCartThunk = () => async (dispatch) => {
    if (!isAuthenticated()) {
        const guestItems = readGuestCart();
        dispatch(setCartGlobal(guestItems));
        return guestItems;
    }

    const url = `${baseUrl}/cartItems`;
    try {
        const res = await axios.get(url, getConfigAuth());
        const items = Array.isArray(res.data) ? res.data : [];
        dispatch(setCartGlobal(items));
        return items;
    } catch (err) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            const guestItems = readGuestCart();
            dispatch(setCartGlobal(guestItems));
            return guestItems;
        }
        console.error("Error cargando carrito:", err);
        return [];
    }
};

export const postCartThunk = (product, quantityRes = 1) => async (dispatch, getState) => {
    if (!product?.id) return;
    const qtyToAdd = Math.max(1, Number(quantityRes) || 1);

    // Flujo invitado (sin iniciar sesión): guardar en Redux + localStorage
    if (!isAuthenticated()) {
        const currentCart = getState().cart || readGuestCart();
        const existingIndex = currentCart.findIndex(
            (item) => Number(item.productId) === Number(product.id)
        );

        let updatedCart;
        if (existingIndex >= 0) {
            updatedCart = currentCart.map((item, idx) =>
                idx === existingIndex
                    ? { ...item, quantity: (Number(item.quantity) || 0) + qtyToAdd, product }
                    : item
            );
        } else {
            updatedCart = [
                ...currentCart,
                {
                    id: `guest-${product.id}`,
                    productId: product.id,
                    quantity: qtyToAdd,
                    product
                }
            ];
        }

        writeGuestCart(updatedCart);
        dispatch(setCartGlobal(updatedCart));
        return updatedCart;
    }

    // Flujo usuario autenticado: sincronizar con backend
    const { cart } = getState();
    const existingProduct = cart?.find(
        (item) => Number(item.productId) === Number(product.id)
    );

    try {
        if (existingProduct) {
            const url = `${baseUrl}/cartItems/${existingProduct.id}`;
            const newQuantity = (Number(existingProduct.quantity) || 0) + qtyToAdd;
            await axios.put(
                url,
                { quantity: newQuantity, productId: product.id },
                getConfigAuth()
            );
        } else {
            const url = `${baseUrl}/cartItems`;
            await axios.post(
                url,
                { quantity: qtyToAdd, productId: product.id },
                getConfigAuth()
            );
        }
        return await dispatch(getCartThunk());
    } catch (err) {
        console.error("Error añadiendo producto al carrito:", err);
        throw err;
    }
};

export const updateCartQuantityThunk = (productCart, newQuantity) => async (dispatch, getState) => {
    const parsedQty = Number(newQuantity);
    if (Number.isNaN(parsedQty) || parsedQty <= 0) {
        return dispatch(deleteCartThunk(productCart.id));
    }

    if (!isAuthenticated()) {
        const currentCart = getState().cart || readGuestCart();
        const updatedCart = currentCart.map((item) =>
            item.id === productCart.id ? { ...item, quantity: parsedQty } : item
        );
        writeGuestCart(updatedCart);
        dispatch(setCartGlobal(updatedCart));
        return updatedCart;
    }

    try {
        const url = `${baseUrl}/cartItems/${productCart.id}`;
        const res = await axios.put(
            url,
            { quantity: parsedQty, productId: productCart.productId },
            getConfigAuth()
        );
        if (res.data?.product) {
            dispatch(updateProductCartG(res.data));
        } else {
            await dispatch(getCartThunk());
        }
    } catch (err) {
        console.error("Error actualizando cantidad:", err);
    }
};

export const deleteCartThunk = (id) => async (dispatch, getState) => {
    if (!isAuthenticated()) {
        const currentCart = getState().cart || readGuestCart();
        const updatedCart = currentCart.filter((item) => item.id !== id);
        writeGuestCart(updatedCart);
        dispatch(deleteProductCartG(id));
        return;
    }

    const url = `${baseUrl}/cartItems/${id}`;
    try {
        await axios.delete(url, getConfigAuth());
        dispatch(deleteProductCartG(id));
    } catch (err) {
        console.error("Error eliminando producto del carrito:", err);
    }
};

/**
 * Fusiona el carrito local de invitado con el carrito del usuario autenticado
 * en el backend para preservar todos los productos agregados antes de loguearse.
 */
export const syncGuestCartThunk = () => async (dispatch) => {
    if (!isAuthenticated()) {
        const guestItems = readGuestCart();
        dispatch(setCartGlobal(guestItems));
        return guestItems;
    }

    const guestItems = readGuestCart();
    if (!guestItems.length) {
        return dispatch(getCartThunk());
    }

    const payloadItems = guestItems
        .map((item) => ({
            productId: Number(item.productId ?? item.product?.id),
            quantity: Math.max(1, Number(item.quantity) || 1)
        }))
        .filter((item) => !Number.isNaN(item.productId) && item.productId > 0);

    try {
        const res = await axios.post(
            `${baseUrl}/cartItems/merge`,
            { items: payloadItems },
            getConfigAuth()
        );
        clearGuestCart();
        const merged = Array.isArray(res.data) ? res.data : [];
        dispatch(setCartGlobal(merged));
        return merged;
    } catch (err) {
        // Fallback si el backend desplegado aún no expone /cartItems/merge
        if (err?.response?.status === 404) {
            try {
                const existingRes = await axios.get(`${baseUrl}/cartItems`, getConfigAuth());
                const serverCart = Array.isArray(existingRes.data) ? existingRes.data : [];

                for (const item of payloadItems) {
                    const existing = serverCart.find(
                        (s) => Number(s.productId) === Number(item.productId)
                    );
                    if (existing) {
                        await axios.put(
                            `${baseUrl}/cartItems/${existing.id}`,
                            {
                                productId: item.productId,
                                quantity: (Number(existing.quantity) || 0) + item.quantity
                            },
                            getConfigAuth()
                        );
                    } else {
                        await axios.post(
                            `${baseUrl}/cartItems`,
                            { productId: item.productId, quantity: item.quantity },
                            getConfigAuth()
                        );
                    }
                }
                clearGuestCart();
                return await dispatch(getCartThunk());
            } catch (fallbackErr) {
                console.error("Error sincronizando carrito en modo fallback:", fallbackErr);
            }
        } else {
            console.error("Error fusionando carrito de invitado:", err);
        }
        return dispatch(getCartThunk());
    }
};

export const resetCartOnLogoutThunk = () => (dispatch) => {
    dispatch(setCartGlobal(readGuestCart()));
};