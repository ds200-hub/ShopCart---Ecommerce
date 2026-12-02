import { useState, useEffect } from "react";
import axios from "axios";
import ProductFilter from "./ProductFilter";
import ProductGrid from "./ProductGrid";

const URL = import.meta.env.VITE_BASE_URL;

function ProductListing() {
    const [productData, setProductData] = useState([]);
    const [originalData, setOriginalData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { data } = await axios.get(`${URL}/Product`);
                setProductData(data);
                setOriginalData(data);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <>
            <div className="relative top-23 mb-50 px-3 lg:px-0 grid grid-cols-1 lg:grid-cols-[1fr_4fr] gap-6">
                <ProductFilter
                    productData={productData}
                    setProductData={setProductData}
                    originalData={originalData}
                    setOriginalData={setOriginalData}
                    className=""
                />
                <ProductGrid
                    productData={productData}
                    loading={loading}
                    className=""
                />
            </div>
        </>
    );
}

export default ProductListing;