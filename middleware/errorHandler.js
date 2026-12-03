export const errorHandler = (error, req, res, next) => {
    console.error(error.message);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Некоректний ідентифікатор"
        });
    }

    res.status(error.status || 500).json({
        message: error.status === 400
            ? "Некоректний запит"
            : "Внутрішня помилка сервера"
    });
};