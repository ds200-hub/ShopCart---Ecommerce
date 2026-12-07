import React, { useState } from 'react';
import { FiShoppingBag, FiUser, FiMail, FiLock, FiArrowRight, FiUsers, FiChevronDown } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const BASE_URL = (import.meta.env.VITE_BASE_URL || "").replace(/\/+$/, "");
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user"
  });

  const [errors, setErrors] = useState({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRoleSelect = (value) => {
    setFormData((prev) => ({ ...prev, role: value }));
    setIsDropdownOpen(false);
  };

  const handleNavigate = (e) => {
    e.preventDefault();
    navigate('/Login');
  };

  const validateForm = () => {
    const newErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      newErrors.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      newErrors.name = "Full name must be at least 2 characters";
    }

    if (!trimmedEmail) {
      newErrors.email = "Email address is required";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!BASE_URL) {
      toast.error("VITE_BASE_URL is not configured in .env");
      return;
    }

    // Sync DOM input values in case browser autofill filled inputs without firing onChange
    const currentForm = e.currentTarget;
    const syncedData = {
      name: currentForm.name?.value ?? formData.name,
      email: currentForm.email?.value ?? formData.email,
      password: currentForm.password?.value ?? formData.password,
      confirmPassword: currentForm.confirmPassword?.value ?? formData.confirmPassword,
      role: formData.role
    };

    setFormData(syncedData);

    const trimmedName = syncedData.name.trim();
    const trimmedEmail = syncedData.email.trim().toLowerCase();

    const newErrors = {};
    if (!trimmedName) {
      newErrors.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      newErrors.name = "Full name must be at least 2 characters";
    }

    if (!trimmedEmail) {
      newErrors.email = "Email address is required";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!syncedData.password) {
      newErrors.password = "Password is required";
    } else if (syncedData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!syncedData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (syncedData.password !== syncedData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill all required fields properly");
      return;
    }

    const payload = {
      name: trimmedName,
      email: trimmedEmail,
      password: syncedData.password,
      confirmPassword: syncedData.confirmPassword,
      role: syncedData.role
    };

    try {
      setIsSubmitting(true);
      const res = await axios.post(`${BASE_URL}/Signup`, payload, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" }
      });

      const { success, role, message } = res.data || {};

      if (success) {
        toast.success(message || "Account created successfully");
        if (role === "user") {
          navigate("/");
        } else {
          navigate("/shop/shopDashboard");
        }
      } else {
        toast.error(message || "Signup failed. Please try again.");
      }
    } catch (err) {
      console.error("Signup Error:", err?.response?.data || err.message);
      const serverMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error;

      const errorMessage =
        serverMessage ||
        (err?.response?.status === 400 || err?.response?.status === 409
          ? "Invalid details or account already exists"
          : "Signup failed. Please try again.");

      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#fedac2]/30 flex items-center justify-center p-4 font-sans box-border">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 sm:p-10 border border-orange-100/50">

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 text-2xl font-bold tracking-tight text-gray-900 mb-2">
            <FiShoppingBag className="text-orange-500 text-2xl" />
            <span>Shop<span className="text-orange-500">Cart</span></span>
          </div>
          <h2 className="text-xl font-semibold text-gray-800">Create an Account</h2>
          <p className="text-sm text-gray-500 mt-1">Sign up to get started with ShopCart</p>
        </div>

        {/* UI Template Form */}
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Account Type
            </label>
            <div className="relative">
              {/* Custom Trigger Button */}
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full h-10 pl-10 pr-10 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all flex items-center justify-between text-left"
              >
                <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400">
                  <FiUsers className="w-4 h-4" />
                </div>
                <span>{formData.role === "user" ? "User (Buy Products)" : "Seller (Sell Products)"}</span>
                <div className="absolute right-3.5 flex items-center pointer-events-none text-gray-400">
                  <FiChevronDown className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Custom Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-20 text-sm">
                  <div
                    onClick={() => handleRoleSelect("user")}
                    className={`px-4 py-2.5 cursor-pointer transition-colors flex items-center justify-between ${formData.role === "user" ? "bg-orange-50 text-orange-600 font-medium" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    User (Buy Products)
                  </div>
                  <div
                    onClick={() => handleRoleSelect("seller")}
                    className={`px-4 py-2.5 cursor-pointer transition-colors flex items-center justify-between ${formData.role === "seller" ? "bg-orange-50 text-orange-600 font-medium" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Seller (Sell Products)
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="name" className="block text-xs font-medium text-gray-700 mb-1.5">
              Full Name
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400 z-10">
                <FiUser className="w-4 h-4" />
              </div>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleInput}
                placeholder="John Doe"
                className={`w-full h-10 pl-10 pr-3.5 bg-gray-50 border rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${errors.name ? "border-red-400 focus:ring-red-500" : "border-gray-200 focus:ring-orange-500"
                  }`}
              />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1.5">
              Email Address
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400 z-10">
                <FiMail className="w-4 h-4" />
              </div>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleInput}
                placeholder="name@example.com"
                className={`w-full h-10 pl-10 pr-3.5 bg-gray-50 border rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${errors.email ? "border-red-400 focus:ring-red-500" : "border-gray-200 focus:ring-orange-500"
                  }`}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400 z-10">
                <FiLock className="w-4 h-4" />
              </div>
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleInput}
                placeholder="••••••••"
                className={`w-full h-10 pl-10 pr-3.5 bg-gray-50 border rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${errors.password ? "border-red-400 focus:ring-red-500" : "border-gray-200 focus:ring-orange-500"
                  }`}
              />
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-medium text-gray-700 mb-1.5">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center pointer-events-none text-gray-400 z-10">
                <FiLock className="w-4 h-4" />
              </div>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleInput}
                placeholder="••••••••"
                className={`w-full h-10 pl-10 pr-3.5 bg-gray-50 border rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${errors.confirmPassword ? "border-red-400 focus:ring-red-500" : "border-gray-200 focus:ring-orange-500"
                  }`}
              />
            </div>
            {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 flex items-center justify-center gap-2 group mt-2"
          >
            <span>{isSubmitting ? "Creating Account..." : "Create Account"}</span>
            <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <a href="#login" className="text-orange-500 font-semibold hover:text-orange-600 transition-colors" onClick={handleNavigate}>
            Sign In
          </a>
        </div>

      </div>
    </div>
  );
}

export default SignupPage;