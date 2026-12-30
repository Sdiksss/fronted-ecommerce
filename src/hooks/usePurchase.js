import axios from "axios";
import getConfigAuth from "../utils/getConfigAuth";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { setCartGlobal } from "../store/slices/cart.slice";
import { baseUrl } from "../services/constants";

const usePurchase = () => {
    const dispatch = useDispatch();

    const [purchases, setPurchases] = useState([]);
    const [isPurchasing, setIsPurchasing] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");

    const url = `${baseUrl}/purchaseItems`;

    const getAllPurchases = async () => {
        try {
            const res = await axios.get(url, getConfigAuth());
            setPurchases(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Error cargando compras:", err);
        }
    };

    const makePurchases = async () => {
        setIsPurchasing(true);
        setPurchaseError("");
        try {
            const res = await axios.post(url, null, getConfigAuth());
            dispatch(setCartGlobal([]));
            return { success: true, data: res.data };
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
        getAllPurchases,
        makePurchases,
        isPurchasing,
        purchaseError
    };
};

export default usePurchase;