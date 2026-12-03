import jwt from "jsonwebtoken";

export const authRequired = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Необхідно авторизуватися"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        req.user = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        next();
    } catch {
        res.status(401).json({
            message: "Недійсний або прострочений токен"
        });
    }
};