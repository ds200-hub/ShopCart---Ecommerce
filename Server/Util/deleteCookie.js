const getCookieOptions = (req) => {
    const host = req.hostname || req.headers.host || "";
    const isLocalhost =
        host.includes("localhost") ||
        host.startsWith("127.0.0.1") ||
        host.startsWith("[::1]");

    const isDeployedHttps =
        !isLocalhost &&
        (process.env.NODE_ENV === "production" ||
            req.secure ||
            req.headers["x-forwarded-proto"] === "https");

    return {
        httpOnly: true,
        secure: isDeployedHttps,
        sameSite: isDeployedHttps ? "none" : "lax",
        path: "/"
    };
};

const deleteCookie = (req, res) => {
    try {
        const { role } = req.body;
        const cookieOptions = getCookieOptions(req);

        if (role === "user") {
            res.clearCookie("userToken", cookieOptions);
        } else if (role === "seller") {
            res.clearCookie("sellerToken", cookieOptions);
        } else {
            res.clearCookie("userToken", cookieOptions);
            res.clearCookie("sellerToken", cookieOptions);
        }

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error during logout" });
    }
};

module.exports = deleteCookie;