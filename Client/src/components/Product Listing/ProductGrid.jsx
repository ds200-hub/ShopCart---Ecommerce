import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const URL = import.meta.env.VITE_BASE_URL || "";

function ProductGrid({ productData = [], loading = false }) {
    const [flag, setFlag] = useState(false);
    const [id, setId] = useState(null);
    const [addingId, setAddingId] = useState(null);
    const [initialDelay, setInitialDelay] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const timer = setTimeout(() => {
            if (isMounted) {
                setInitialDelay(false);
            }
        }, 1500);

        return () => {
            isMounted = false;
            clearTimeout(timer);
        };
    }, []);

    const showLoading = Boolean(loading) || initialDelay;
    const safeProducts = Array.isArray(productData) ? productData : [];

    const handleAddToCart = async (ProductId, price) => {
        setErrorMsg("");
        setAddingId(ProductId);

        try {
            let resolvedUserId = id;

            if (!flag || !resolvedUserId) {
                const isUser = await axios.get(`${URL}/userVerification?role=user`, {
                    withCredentials: true,
                });

                const { success, userId, role } = isUser?.data || {};

                if (!success || role !== "user" || !userId) {
                    setFlag(false);
                    setId(null);
                    navigate("/Login");
                    return;
                }

                resolvedUserId = userId;
                setFlag(true);
                setId(userId);
            }

            const res = await axios.post(
                `${URL}/Product/Cart`,
                {
                    ProductId,
                    price,
                    id: resolvedUserId,
                    role: "user",
                },
                {
                    withCredentials: true,
                }
            );

            if (res?.data?.success) {
                navigate("/Cart");
            } else {
                setErrorMsg(res?.data?.message || "Could not add item to cart.");
            }
        } catch (err) {
            const status = err?.response?.status;
            if (status === 401 || status === 403) {
                setFlag(false);
                setId(null);
                navigate("/Login");
                return;
            }

            const message =
                err?.response?.data?.message ||
                err?.message ||
                "Something went wrong while adding to cart.";
            setErrorMsg(message);
        } finally {
            setAddingId(null);
        }
    };

    return (
        <div className="w-full">
            {errorMsg && (
                <div
                    role="alert"
                    className="mb-4 mx-1 sm:mx-3 lg:ml-0 lg:mr-3 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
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

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 mx-1 sm:mx-3 lg:ml-0 lg:mr-3">
                {showLoading ? (
                    [1, 2, 3, 4, 5, 6, 7, 8].map((skeleton) => (
                        <div
                            key={skeleton}
                            className="rounded-xl border border-gray-200 bg-white p-2.5 sm:p-4 shadow-sm flex flex-col justify-between animate-pulse"
                        >
                            <div>
                                <div className="h-32 sm:h-44 w-full rounded-lg bg-gray-200" />

                                <div className="mt-3 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="h-3 w-14 sm:w-16 rounded bg-orange-100" />
                                        <div className="h-3 w-16 sm:w-20 rounded bg-gray-200" />
                                    </div>

                                    <div className="h-4 w-3/4 rounded bg-gray-200" />

                                    <div className="pt-1 flex items-center gap-2">
                                        <div className="h-5 w-14 sm:w-16 rounded bg-gray-200" />
                                        <div className="h-3 w-10 sm:w-12 rounded bg-gray-200" />
                                        <div className="h-4 w-12 sm:w-14 rounded bg-emerald-100" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 h-9 w-full rounded-lg bg-orange-200" />
                        </div>
                    ))
                ) : safeProducts.length > 0 ? (
                    safeProducts.map((item) => {
                        const finalPrice = item?.PriceAfterDiscount ?? item?.Price ?? 0;
                        const originalPrice = item?.Price ?? 0;
                        const discount = Number(item?.Discount ?? 0);

                        return (
                            <div
                                key={item._id}
                                className="rounded-xl border border-gray-200 bg-white p-2.5 sm:p-4 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                            >
                                <div>
                                    <img
                                        src={item.Image}
                                        alt={item.Name || "Product image"}
                                        className="h-32 sm:h-44 w-full rounded-lg object-cover"
                                    />

                                    <div className="mt-2.5 sm:mt-3 space-y-1 sm:space-y-1.5">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                                            <span className="text-[10px] sm:text-[11px] font-semibold text-orange-500 uppercase tracking-wide truncate">
                                                {item.Category}
                                            </span>
                                            <span className="text-[10px] sm:text-[11px] text-gray-400 font-medium truncate">
                                                Seller:{" "}
                                                <span className="text-gray-600 font-semibold">
                                                    {item.shopName}
                                                </span>
                                            </span>
                                        </div>

                                        <h3 className="font-semibold text-xs sm:text-sm text-gray-800 line-clamp-2 leading-snug">
                                            {item.Name}
                                        </h3>

                                        <div className="pt-1 flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                                            <span className="text-sm sm:text-base font-bold text-gray-900">
                                                ₹{Number(finalPrice).toLocaleString("en-IN")}
                                            </span>

                                            {originalPrice > finalPrice && (
                                                <span className="line-through text-[11px] sm:text-xs text-gray-400">
                                                    ₹{Number(originalPrice).toLocaleString("en-IN")}
                                                </span>
                                            )}

                                            {discount > 0 && (
                                                <span className="text-emerald-600 text-[10px] sm:text-xs font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                                                    {discount}% OFF
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    disabled={addingId === item._id}
                                    className="mt-3 sm:mt-4 w-full rounded-lg bg-orange-500 py-2 text-xs sm:text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed transition"
                                    onClick={() => handleAddToCart(item._id, finalPrice)}
                                >
                                    {addingId === item._id ? "Adding..." : "Add to Cart"}
                                </button>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full w-full min-h-87.5 flex flex-col items-center justify-center p-8 text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
                        <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-4 text-orange-500">
                            <svg
                                className="w-10 h-10"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="1.5"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 4h.01"
                                />
                            </svg>
                        </div>

                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                            No Products Found
                        </h3>

                        <p className="text-sm text-gray-500 max-w-md">
                            We couldn't find any items matching your current filters or
                            search criteria. Try clearing your filters or searching for
                            something else.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ProductGrid;