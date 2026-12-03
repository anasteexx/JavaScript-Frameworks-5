export const validateProduct = (req, res, next) => {
    const {
        name, category, price, stock,
        volume, description, image
    } = req.body || {};

    const errors = [];

    if (typeof name !== "string" || name.trim().length < 2) {
        errors.push("Назва повинна містити мінімум 2 символи");
    }

    if (typeof category !== "string" || !category.trim()) {
        errors.push("Оберіть категорію товару");
    }

    if (typeof price !== "number" ||
        !Number.isFinite(price) || price < 0) {
        errors.push("Некоректна ціна товару");
    }

    if (!Number.isInteger(stock) || stock < 0) {
        errors.push("Некоректна кількість товару");
    }

    if (volume !== undefined && typeof volume !== "string") {
        errors.push("Некоректний об'єм товару");
    }

    if (description !== undefined &&
        (typeof description !== "string" || description.length > 1000)) {
        errors.push("Некоректний опис товару");
    }

    if (image !== undefined && typeof image !== "string") {
        errors.push("Некоректне зображення");
    }

    if (errors.length > 0) {
        return res.status(400).json({
            message: errors.join(". "),
            errors
        });
    }

    next();
};