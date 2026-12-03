import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";

const createToken = (user) => {
    return jwt.sign(
        {
            userId: user._id.toString(),
            userName: user.userName
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "2h",
            algorithm: "HS256"
        }
    );
};

export const register = async (req, res, next) => {
    try {
        const { userName, password, registrationKey } = req.body || {};

        if (!process.env.REGISTRATION_KEY ||
            registrationKey !== process.env.REGISTRATION_KEY) {
            return res.status(403).json({
                message: "Реєстрація заборонена"
            });
        }

        if (typeof userName !== "string" ||
            userName.trim().length < 3 ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Некоректне ім'я або пароль"
            });
        }

        const existingUser = await User.findOne({
            userName: userName.trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Користувач уже існує"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            userName: userName.trim(),
            password: hashedPassword
        });

        res.status(201).json({
            message: "Реєстрація успішна",
            token: createToken(user),
            userName: user.userName
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Користувач уже існує"
            });
        }

        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { userName, password } = req.body || {};

        if (typeof userName !== "string" ||
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Некоректні дані"
            });
        }

        const user = await User.findOne({
            userName: userName.trim()
        }).select("+password");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Неправильний логін або пароль"
            });
        }

        res.json({
            message: "Вхід успішний",
            token: createToken(user),
            userName: user.userName
        });
    } catch (error) {
        next(error);
    }
};