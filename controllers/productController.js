import mongoose from "mongoose";
import { Product } from "../models/Product.js";

const productData = (body) => {
    const fields = [
        "name", "category", "price", "stock",
        "volume", "description", "image"
    ];

    return Object.fromEntries(
        fields
            .filter(field => body[field] !== undefined)
            .map(field => [field, body[field]])
    );
};

export const getProducts = async (req, res, next) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        next(error);
    }
};

export const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Товар не знайдено"
            });
        }

        res.json(product);
    } catch (error) {
        next(error);
    }
};

export const createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(
            productData(req.body)
        );

        res.status(201).json(product);
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            productData(req.body),
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: "Товар не знайдено"
            });
        }

        res.json(product);
    } catch (error) {
        next(error);
    }
};

export const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!product) {
            return res.status(404).json({
                message: "Товар не знайдено"
            });
        }

        res.json({
            message: "Товар успішно видалено"
        });
    } catch (error) {
        next(error);
    }
};

export const validateId = (req, res, next) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({
            message: "Некоректний ідентифікатор товару"
        });
    }

    next();
};