import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isInteger
        },
        volume: {
            type: String,
            default: ""
        },
        description: {
            type: String,
            default: "",
            maxlength: 1000
        },
        image: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            transform: (doc, ret) => {
                ret.id = ret._id.toString();
                delete ret._id;
                return ret;
            }
        }
    }
);

export const Product = mongoose.model("Product", productSchema);