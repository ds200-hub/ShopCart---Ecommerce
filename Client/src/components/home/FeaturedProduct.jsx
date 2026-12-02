import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const URL = import.meta.env.VITE_BASE_URL || "";

function FeaturedProduct() {
    const [itemsList, setItemsList] = useState([]);
    const [flag, setFlag] = useState(false);
    const [id, setId] = useState(null);
    const [addingId, setAddingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const { data } = await axios.get(`${URL}/Product`);

                const topProducts = data
                    .filter((item) => Number(item.Discount) > 0)
                    .sort((a, b) => Number(b.Discount) - Number(a.Discount))
                    .slice(0, 4);

                setItemsList(topProducts);
            } catch (error) {
                console.log(error);
                setItemsList([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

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
        <section className="w-full pt-4 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
                <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                        Top Discounted Product
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 leading-normal">
                        Biggest price drops across fashion, electronics &amp; accessories
                    </p>
                </div>

                {errorMsg && (
                    <div
                        role="alert"
                        className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {loading ? (
                        [1, 2, 3, 4].map((skeleton) => (
                            <div
                                key={skeleton}
                                className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm flex flex-col justify-between animate-pulse"
                            >
                                <div>
                                    <div className="h-48 w-full rounded-xl bg-gray-100" />

                                    <div className="mt-3.5 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="h-3 w-16 rounded bg-orange-100" />
                                            <div className="h-3 w-20 rounded bg-gray-100" />
                                        </div>

                                        <div className="h-4 w-3/4 rounded bg-gray-200" />

                                        <div className="pt-1 flex items-center gap-2">
                                            <div className="h-5 w-16 rounded bg-gray-200" />
                                            <div className="h-3.5 w-12 rounded bg-gray-100" />
                                            <div className="h-5 w-16 rounded-md bg-emerald-100" />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 h-10 w-full rounded-xl bg-orange-200/80" />
                            </div>
                        ))
                    ) : itemsList.length > 0 ? (
                        itemsList.map((item) => {
                            const finalPrice = item?.PriceAfterDiscount ?? item?.Price ?? 0;
                            const originalPrice = item?.Price ?? 0;
                            const discount = Number(item?.Discount ?? 0);

                            return (
                                <article
                                    key={item._id}
                                    className="group rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm hover:shadow-md hover:border-orange-200 transition-all duration-200 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="relative h-48 w-full overflow-hidden rounded-xl bg-gray-50 border border-gray-100">
                                            <img
                                                src={item.Image}
                                                alt={item.Name || "Product image"}
                                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>

                                        <div className="mt-3.5 space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-bold text-orange-500 uppercase tracking-wider">
                                                    {item.Category}
                                                </span>

                                                <span className="text-[11px] text-gray-400 truncate">
                                                    Seller:{" "}
                                                    <span className="text-gray-600 font-medium">
                                                        {item.shopName}
                                                    </span>
                                                </span>
                                            </div>

                                            <h3 className="font-semibold text-[15px] text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
                                                {item.Name}
                                            </h3>

                                            <div className="pt-1 flex items-center gap-2 flex-wrap">
                                                <span className="text-base font-bold text-gray-900">
                                                    ₹{Number(finalPrice).toLocaleString("en-IN")}
                                                </span>

                                                {originalPrice > finalPrice && (
                                                    <span className="line-through text-xs text-gray-400">
                                                        ₹{Number(originalPrice).toLocaleString("en-IN")}
                                                    </span>
                                                )}

                                                {discount > 0 && (
                                                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                                                        {discount}% OFF
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={addingId === item._id}
                                        className="mt-4 w-full rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-orange-600 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
                                        onClick={() => handleAddToCart(item._id, finalPrice)}
                                    >
                                        {addingId === item._id ? "Adding..." : "Add to Cart"}
                                    </button>
                                </article>
                            );
                        })
                    ) : (
                        <div className="col-span-full w-full min-h-72 flex flex-col items-center justify-center p-8 text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                                No Products Found
                            </h3>
                            <p className="text-sm text-gray-500 max-w-md">
                                No discounted products are available right now. Check back soon for new deals!
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default FeaturedProduct;