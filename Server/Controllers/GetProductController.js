const ProductModel = require("../Schema/ProductSchema");

const getProduct = async(req, res) => {
    const id = req.params.id;
    const product = await ProductModel.findById(id);
    return res.json({success: true, data: product});
}

module.exports = getProduct;