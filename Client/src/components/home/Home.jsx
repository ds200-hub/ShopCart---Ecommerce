import Cateogory from "./Cateogory";
import FeaturedProduct from "./FeaturedProduct";
import Hero from "./Hero";

function Home() {
    return (
        <main className="w-full overflow-x-hidden">
            <Hero />
            <Cateogory />
            <FeaturedProduct />
        </main>
    );
}

export default Home;