import menDressImg from "../../assets/Images/men dress.png";
import womenDressImg from "../../assets/Images/women dress.png";
import electronicsImg from "../../assets/Images/electronics.png";
import homeAndLivingImg from "../../assets/Images/home and living.png";
import accessoriesImg from "../../assets/Images/accessories.png";
import topDealsImg from "../../assets/Images/top deals.png";
import { useNavigate } from "react-router-dom";

const categories = [
    { label: "Men", img: menDressImg, alt: "men dress", imgClass: "h-24 w-24 sm:h-28 sm:w-28" },
    { label: "Women", img: womenDressImg, alt: "women dress", imgClass: "h-24 w-20 sm:h-28 sm:w-24" },
    { label: "Electronics", img: electronicsImg, alt: "electronics", imgClass: "h-24 w-24 sm:h-28 sm:w-28" },
    { label: "Home & Living", img: homeAndLivingImg, alt: "home and living", imgClass: "h-24 w-24 sm:h-28 sm:w-28" },
    { label: "Accessories", img: accessoriesImg, alt: "accessories", imgClass: "h-24 w-24 sm:h-28 sm:w-28" },
    { label: "Top Deals", img: topDealsImg, alt: "top deals", imgClass: "h-24 w-24 sm:h-28 sm:w-28" },
];

function Cateogory() {
    const navigate = useNavigate();

    const handleShopBtn = () => {
        navigate("/ProductListing");
    };

    return (
        <section className="w-full py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
                    Shop By Cateogory
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 lg:gap-6">
                    {categories.map((cat) => (
                        <button
                            key={cat.label}
                            type="button"
                            onClick={handleShopBtn}
                            className="flex flex-col items-center justify-center bg-white border border-gray-100 shadow-sm rounded-3xl hover:shadow-xl hover:border-orange-200 transition-all duration-150 ease-in-out py-4 px-2 cursor-pointer"
                        >
                            <img
                                className={`${cat.imgClass} object-contain`}
                                src={cat.img}
                                alt={cat.alt}
                            />
                            <p className="font-semibold text-sm sm:text-base text-gray-800 mt-2 text-center">
                                {cat.label}
                            </p>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Cateogory;