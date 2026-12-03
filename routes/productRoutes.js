import express from "express";

import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    validateId
} from "../controllers/productController.js";

import { validateProduct } from "../middleware/validateProduct.js";
import { authRequired } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);

router.get("/:id", validateId, getProductById);

router.post("/", authRequired, validateProduct, createProduct);

router.put("/:id", authRequired, validateId, validateProduct, updateProduct);

router.delete("/:id", authRequired, validateId, deleteProduct);

export default router;