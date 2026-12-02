import { useEffect, useState } from "react";
import { FiTrash2, FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";

const URL = import.meta.env.VITE_BASE_URL || "";

function Cart() {
    const [cartItem, setCartItem] = useState([]);
    const [Subtotal, setSubTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    const cartProduct = async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        }
        setErrorMsg("");

        try {
            const user = await axios.get(`${URL}/userVerification?role=user`, {
                withCredentials: true,
            });
            const { success: userOk, userId } = user?.data || {};

            if (!userOk || !userId) {
                setCartItem([]);
                setSubTotal(0);
                return;
            }

            const res = await axios.post(
                `${URL}/Product/Cart/CartItem`,
                { userId },
                { withCredentials: true }
            );

            const { success, data, totalPrice } = res?.data || {};
            if (success) {
                setCartItem(Array.isArray(data) ? data : []);
                setSubTotal(Number(totalPrice) || 0);
            }
        } catch (err) {
            const status = err?.response?.status;
            if (status !== 401 && status !== 403) {
                setErrorMsg(
                    err?.response?.data?.message ||
                        err?.message ||
                        "Failed to load cart items."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const loadCart = async () => {
            if (isMounted) {
                await cartProduct(true);
            }
        };

        loadCart();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleDeleteProduct = async (id) => {
        setErrorMsg("");
        try {
            const res = await axios.delete(`${URL}/Product/Cart/CartItem/${id}`, {
                withCredentials: true,
            });
            if (res?.data?.success) {
                await cartProduct(false);
            }
        } catch (err) {
            setErrorMsg(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to remove item from cart."
            );
        }
    };

    const handleCount = async (previousQty, value, id) => {
        const updatedQty = previousQty + value;
        if (updatedQty >= 1 && updatedQty <= 5) {
            setErrorMsg("");
            try {
                const res = await axios.patch(
                    `${URL}/Product/Cart/CartItem/qtyUpdate/${id}`,
                    { updatedQty },
                    { withCredentials: true }
                );
                if (res?.data?.success) {
                    await cartProduct(false);
                }
            } catch (err) {
                setErrorMsg(
                    err?.response?.data?.message ||
                        err?.message ||
                        "Failed to update quantity."
                );
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
            {/* Main Container */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 w-full grow">
                <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
                    Shopping Cart
                </h1>

                {errorMsg && (
                    <div
                        role="alert"
                        className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        <span>{errorMsg}</span>
                        <button
                            type="button"
                            onClick={() => setErrorMsg("")}
                            className="ml-4 text-xs font-semibold underline hover:text-red-900"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Cart Items List */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                        {loading ? (
                            <div className="divide-y divide-gray-100 animate-pulse">
                                {[1, 2, 3].map((skeleton) => (
                                    <div
                                        key={skeleton}
                                        className="py-4 flex flex-col sm:flex-row items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-4 w-full sm:w-auto">
                                            <div className="w-20 h-20 rounded-lg bg-gray-200 shrink-0" />
                                            <div className="space-y-2 w-40">
                                                <div className="h-4 bg-gray-200 rounded w-3/4" />
                                                <div className="h-3 bg-orange-100 rounded w-1/3" />
                                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                                            <div className="h-8 w-24 bg-gray-200 rounded-md" />
                                            <div className="h-5 w-5 bg-gray-200 rounded" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : cartItem.length === 0 ? (
                            <div className="py-12 text-center text-gray-500">
                                Your cart is currently empty.
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {cartItem.map((cart) =>
                                    (Array.isArray(cart?.items) ? cart.items : []).map(
                                        (item, idx) => {
                                            const product =
                                                item?.productId && typeof item.productId === "object"
                                                    ? item.productId
                                                    : {};
                                            const itemKey = `${cart._id}-${item?._id || product?._id || idx}`;

                                            return (
                                                <div
                                                    key={itemKey}
                                                    className="py-4 flex flex-col sm:flex-row items-center justify-between gap-4"
                                                >
                                                    <div className="flex items-center gap-4 w-full sm:w-auto">
                                                        <img
                                                            src={product.Image || ""}
                                                            alt={product.Name || "Product"}
                                                            className="w-20 h-20 object-contain rounded-lg bg-gray-50 p-2 border border-gray-100"
                                                        />
                                                        <div>
                                                            <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
                                                                {product.Name || "Product"}
                                                            </h3>
                                                            <p className="text-xs text-orange-500 font-bold mt-0.5">
                                                                {product.Category || ""}
                                                            </p>
                                                            <p className="text-gray-900 font-bold text-sm mt-1">
                                                                ₹{product.PriceAfterDiscount ?? 0}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Quantity Controls & Remove */}
                                                    <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                                                        <div className="flex items-center border border-gray-300 rounded-md">
                                                            <button
                                                                type="button"
                                                                className="px-2.5 py-1 bg-gray-100 text-gray-600 hover:bg-gray-200 transition font-semibold"
                                                                onClick={() =>
                                                                    handleCount(item.quantity, -1, cart._id)
                                                                }
                                                            >
                                                                -
                                                            </button>
                                                            <span className="px-3 py-1 text-sm font-medium text-gray-800">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="px-2.5 py-1 bg-gray-100 text-gray-600 hover:bg-gray-200 transition font-semibold"
                                                                onClick={() =>
                                                                    handleCount(item.quantity, 1, cart._id)
                                                                }
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            aria-label="Remove item"
                                                            className="text-gray-400 hover:text-red-500 transition text-lg"
                                                            onClick={() => handleDeleteProduct(cart._id)}
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        }
                                    )
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right: Order Summary Sidebar */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm h-fit">
                        <h2 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-3">
                            Order Summary
                        </h2>

                        {loading ? (
                            <div className="space-y-3 text-sm animate-pulse">
                                <div className="flex justify-between">
                                    <span className="h-4 w-16 bg-gray-200 rounded" />
                                    <span className="h-4 w-14 bg-gray-200 rounded" />
                                </div>
                                <div className="flex justify-between">
                                    <span className="h-4 w-20 bg-gray-200 rounded" />
                                    <span className="font-semibold text-green-600">FREE</span>
                                </div>
                                <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                                    <span className="h-5 w-12 bg-gray-200 rounded" />
                                    <span className="h-5 w-16 bg-gray-200 rounded" />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3 text-sm text-gray-600">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-gray-800">₹{Subtotal}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span>Shipping Fee</span>
                                    <span className="font-semibold text-green-600">FREE</span>
                                </div>

                                <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-bold text-gray-900">
                                    <span>Total</span>
                                    <span>₹{Subtotal}</span>
                                </div>
                            </div>
                        )}

                        <Link
                            to="/checkout"
                            className="mt-6 w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 rounded-lg transition shadow-sm flex items-center justify-center gap-2"
                        >
                            Proceed to Checkout
                            <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;