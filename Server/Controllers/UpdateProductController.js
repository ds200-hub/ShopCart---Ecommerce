const ProductModel = require("../Schema/ProductSchema"); // Matching your schema path

const UpdateProduct = async (req, res) => {
    try {
        const { id } = req.params; // Fetching product ID from URL params
        const { Name, Category, Price, Discount, PriceAfterDiscount, Stock, shopName } = req.body;

        // Find existing product to check if it exists and keep old image if no new file is uploaded
        const existingProduct = await ProductModel.findById(id);
        if (!existingProduct) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // Determine image path (use new uploaded file path if available, otherwise keep existing image)
        const imagePath = req.file ? req.file.path : existingProduct.Image;

        // Perform the update
        const updatedProduct = await ProductModel.findByIdAndUpdate(
            id,
            {
                Name: Name || existingProduct.Name,
                Category: Category || existingProduct.Category,
                Price: Price !== undefined ? Number(Price) : existingProduct.Price,
                Discount: Discount !== undefined ? Number(Discount) : existingProduct.Discount,
                PriceAfterDiscount: PriceAfterDiscount !== undefined ? Number(PriceAfterDiscount) : existingProduct.PriceAfterDiscount,
                Stock: Stock !== undefined ? Number(Stock) : existingProduct.Stock,
                shopName: shopName || existingProduct.shopName,
                Image: imagePath
            },
            { new: true, runValidators: true }
        );

        return res.json({
            success: true,
            message: "Product updated successfully!",
            data: updatedProduct
        });

    } catch (err) {
        console.error("Error updating product:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error while updating product",
            error: err.message
        });
    }
};

module.exports = UpdateProduct;