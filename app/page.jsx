import ProductCard from "@/components/ProductCard";
import { products } from "@/data/dummyData"; // Assuming the data is available here
import "bootstrap/dist/css/bootstrap.min.css";

const Page = () => {
  return (
    <div className="container my-5">
      <h2 className="text-center mb-5">Our Latest Products</h2>
      <div className="row g-4">
        {products.slice(0, 2).map((product) => (
          <div key={product.id} className="col-md-6 col-lg-4 col-xl-3">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Page;
