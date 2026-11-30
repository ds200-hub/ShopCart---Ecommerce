import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    FiArrowLeft,
    FiUploadCloud,
    FiX,
    FiImage,
    FiLogOut
} from 'react-icons/fi';

const URL = import.meta.env.VITE_BASE_URL;

export default function EditProduct() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        Name: '',
        Category: '',
        Price: '',
        Discount: '',
        PriceAfterDiscount: '',
        Stock: '',
        shopName: ''
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(true);

    // Verify Seller & Fetch Product Details for Pre-filling
    const fetchProductDetails = async () => {
        try {
            const isUser = await axios.get(`${URL}/userVerification`, { withCredentials: true });
            const { success, role } = isUser.data;
            if (!success || role !== "seller") {
                navigate("/Login");
                return;
            }

            // Fetch existing product data by ID
            const res = await axios.get(`${URL}/getProduct/${id}`, { withCredentials: true });
            console.log(res);
            if (res.data.success) {
                const product = res.data.data || res.data;
                setFormData({
                    Name: product.Name || '',
                    Category: product.Category || '',
                    Price: product.Price || '',
                    Discount: product.Discount || '',
                    PriceAfterDiscount: product.PriceAfterDiscount || '',
                    Stock: product.Stock || '',
                    shopName: product.shopName || ''
                });
                if (product.Image) {
                    setImagePreview(product.Image);
                }
            }
        } catch (error) {
            console.error("Failed to load product details:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProductDetails();
    }, [id]);

    // Handle standard form inputs
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // Handle local image file selection & preview generation
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please upload a valid image file (PNG, JPG, WEBP, etc.).');
                return;
            }

            setImageFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
    };

    // Handle Form Update Submission
    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append("productId", id);
        data.append("Name", formData.Name);
        data.append("Category", formData.Category);
        data.append("Price", formData.Price);
        data.append("Discount", formData.Discount);
        data.append("PriceAfterDiscount", formData.PriceAfterDiscount);
        data.append("Stock", formData.Stock);
        data.append("shopName", formData.shopName);

        if (imageFile) {
            data.append("image", imageFile);
        }

        try {
            const res = await axios.put(`${URL}/updateProduct/${id}`, data, { withCredentials: true });
            if (res.data.success) {
                alert(res.data.message || "Product updated successfully!");
                navigate("/shop/shopDashboard");
            }
        } catch (error) {
            console.error("Failed to update product:", error);
            alert(error.response?.data?.message || "Failed to update product.");
        }
    };

    const handleLogout = async () => {
        try {
            const res = await axios.post(`${URL}/deleteCookie`, { role: "seller" }, { withCredentials: true });
            if (res.data.success) {
                navigate("/Login");
            }
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500 font-medium">
                Loading product details...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold tracking-tight text-gray-900">
                            Shop<span className="text-amber-500">Cart</span>
                        </span>
                        <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
                            Seller Portal
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                    >
                        <FiLogOut className="w-4 h-4" />
                        <span>Logout</span>
                    </button>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Back Button & Header */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate("/shop/shopDashboard")}
                        className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-3.5 py-2 rounded-lg shadow-xs transition-colors"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        <span>Back to Dashboard</span>
                    </button>
                </div>

                {/* Edit Product Form Card */}
                <section className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="bg-amber-50 px-6 py-4 border-b border-amber-100 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-orange-600 mb-0.5">
                                Inventory Modification
                            </p>
                            <h1 className="text-lg font-bold text-gray-900">Edit Product Details</h1>
                        </div>
                        <span className="text-xs text-gray-500 font-medium">* Required fields</span>
                    </div>

                    <form onSubmit={handleUpdateSubmit} className="p-6 md:p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Product Title *
                                </label>
                                <input
                                    type="text"
                                    name="Name"
                                    value={formData.Name}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Wireless Noise Cancelling Headphones"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Category *
                                </label>
                                <select
                                    name="Category"
                                    value={formData.Category}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    required
                                >
                                    <option value="">Select Category Name</option>
                                    <option value="Men">Men</option>
                                    <option value="Women">Women</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Home & Living">Home & Living</option>
                                    <option value="Accessories">Accessories</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Original Price (₹) *
                                </label>
                                <input
                                    type="number"
                                    name="Price"
                                    value={formData.Price}
                                    onChange={handleInputChange}
                                    placeholder="3999"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Discount (%) *
                                </label>
                                <input
                                    type="number"
                                    name="Discount"
                                    value={formData.Discount}
                                    onChange={handleInputChange}
                                    placeholder="10"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Discounted / Sale Price (₹)
                                </label>
                                <input
                                    type="number"
                                    name="PriceAfterDiscount"
                                    value={formData.PriceAfterDiscount}
                                    onChange={handleInputChange}
                                    placeholder="2999"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                    Stock Quantity *
                                </label>
                                <input
                                    type="number"
                                    name="Stock"
                                    value={formData.Stock}
                                    onChange={handleInputChange}
                                    placeholder="50"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* File Upload / Image Preview Zone */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                Product Image
                            </label>

                            <div className="relative">
                                <input
                                    type="file"
                                    id="productImageInput"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="sr-only"
                                />

                                {!imagePreview ? (
                                    <label
                                        htmlFor="productImageInput"
                                        className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-amber-50/50 hover:border-amber-400 transition-colors"
                                    >
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <FiUploadCloud className="w-10 h-10 text-amber-500 mb-2" />
                                            <p className="mb-1 text-sm font-semibold text-gray-700">
                                                Click to upload new image <span className="font-normal text-gray-500">or drop</span>
                                            </p>
                                            <p className="text-xs text-gray-500">PNG, JPG, WEBP or JPEG (max 5MB)</p>
                                        </div>
                                    </label>
                                ) : (
                                    <div className="relative w-48 h-48 border border-gray-200 rounded-xl overflow-hidden group shadow-sm bg-gray-50">
                                        <img
                                            src={imagePreview}
                                            alt="Product Preview"
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="absolute top-2 right-2 bg-rose-600 text-white p-1.5 rounded-full hover:bg-rose-700 transition-colors shadow-md cursor-pointer"
                                            title="Remove Image"
                                        >
                                            <FiX className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                                Shop Name *
                            </label>
                            <input
                                type="text"
                                name="shopName"
                                value={formData.shopName}
                                onChange={handleInputChange}
                                placeholder="e.g. Apex Retail Store"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                required
                            />
                        </div>

                        {/* Form Buttons */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => navigate("/shop/shopDashboard")}
                                className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors shadow-sm cursor-pointer"
                            >
                                Update Product
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}