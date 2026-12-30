import axios from "axios";
import getConfigAuth from "../utils/getConfigAuth";
import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { setCartGlobal } from "../store/slices/cart.slice";
import { baseUrl } from "../services/constants";

const usePurchase = () => {
    const dispatch = useDispatch();

    const [purchases, setPurchases] = useState([]);
    const [loadingPurchases, setLoadingPurchases] = useState(false);
    const [isPurchasing, setIsPurchasing] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");

    const url = `${baseUrl}/purchaseItems`;

    const getAllPurchases = useCallback(async () => {
        setLoadingPurchases(true);
        try {
            const res = await axios.get(url, getConfigAuth());
            const list = Array.isArray(res.data) ? res.data : [];
            setPurchases(list);
            return list;
        } catch (err) {
            console.error("Error cargando compras:", err);
            return [];
        } finally {
            setLoadingPurchases(false);
        }
    }, [url]);

    const makePurchases = async ({
        paymentMethod = "Yape",
        paymentReference = "",
        shippingAddress = ""
    } = {}) => {
        setIsPurchasing(true);
        setPurchaseError("");
        try {
            const res = await axios.post(
                url,
                { paymentMethod, paymentReference, shippingAddress },
                getConfigAuth()
            );
            dispatch(setCartGlobal([]));
            const items = Array.isArray(res.data) ? res.data : [];
            return {
                success: true,
                data: items,
                orderCode: items[0]?.orderCode || null
            };
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                "No se pudo completar la compra. Intenta nuevamente.";
            setPurchaseError(msg);
            return { success: false, error: msg };
        } finally {
            setIsPurchasing(false);
        }
    };

    return {
        purchases,
        loadingPurchases,
        getAllPurchases,
        makePurchases,
        isPurchasing,
        purchaseError
    };
};

export default usePurchase;