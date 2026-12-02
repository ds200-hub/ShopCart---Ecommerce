import { useNavigate } from "react-router-dom";
import heroImg from "../../assets/Images/hero-Img.png";

function Hero() {
    const navigate = useNavigate();

    const handleShopBtn = () => {
        navigate("/ProductListing");
    };

    return (
        <section className="w-full bg-[#fae1c5] mt-16 md:mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-14 grid grid-cols-1 md:grid-cols-2 items-center gap-8">
                <div className="flex flex-col justify-center items-center md:items-start gap-4 sm:gap-5">
                    <p className="text-orange-600 text-sm sm:text-base font-semibold uppercase tracking-wider">
                        Summer Sale
                    </p>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-gray-900 text-center md:text-left">
                        Up to 50% OFF <br />
                        On Latest Collection
                    </h1>

                    <p className="text-gray-700 text-sm sm:text-base lg:text-lg max-w-xl text-center md:text-left">
                        Discover trendy fashion, electronics, and accessories at amazing
                        prices. Shop now and enjoy exclusive discounts.
                    </p>

                    <button
                        type="button"
                        onClick={handleShopBtn}
                        className="bg-orange-500 text-white font-medium px-7 py-3 rounded-lg w-fit hover:bg-orange-600 transition cursor-pointer"
                    >
                        Shop Now
                    </button>
                </div>

                <div className="w-full flex justify-center items-center">
                    <img
                        src={heroImg}
                        alt="Hero Product"
                        className="w-full max-w-md lg:max-w-lg h-64 sm:h-80 lg:h-96 object-contain"
                    />
                </div>
            </div>
        </section>
    );
}

export default Hero;