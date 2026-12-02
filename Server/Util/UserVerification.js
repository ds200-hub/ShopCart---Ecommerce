const jwt = require("jsonwebtoken");
const cartModel = require("../Schema/CartSchema");
const userModel = require("../Schema/UserSchema");
require("dotenv").config();
const userVerification = async (req, res, next) => {
    const role = req.query.role || req.body?.role;

    console.log(role);

    let token;
    if (role == "user") {
        token = req.cookies.userToken;
    }
    else {
        token = req.cookies.sellerToken;
    }

    if (!token) { 
        console.log("Working");
        return res.json({ success: false });
    }

    const result = jwt.verify(token, process.env.Token_Key);
    const { id } = result;

    const user = await userModel.findById(id);

    console.log(user);

    if (req.method === "POST") {
        req.userId = id;
        return next();
    }


    return res.json({ success: true, userId: id, name: user.name, year: new Date(user.createdAt).getFullYear(), email: user.email, role: user.role });
}

module.exports = userVerification;