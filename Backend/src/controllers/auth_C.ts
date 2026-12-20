import type { Request, Response } from "express";
import {prisma} from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const signUp = async (
    req: Request,
    res: Response
) => {

    try {
        
        const {name, email, password} = req.body;

        if(!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const existing_user = await prisma.user.findUnique({
            where: {
                email: email
            }
        })

        if(existing_user){
            return res.status(409).json({
                message: "Email already registered"
            })
        }

        const hash_pass = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                name, 
                email,
                password: hash_pass
            }
        })

        return res.status(201).json({
            message: "Account created successfully",
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email
            }
        })

    } catch (error) {

        console.error("Signup Error", error);

        return res.status(500).json({
            message: "Internal Server error"
        })
        
    }
}

export const login = async (
    req: Request,
    res: Response
) => {

    try {
        
        const {email, password} = req.body;

        if(!email || !password){

            return res.status(400).json({
                message: "Email and password are required"
            })
        }

        const user = await prisma.user.findUnique({
            where: {email: email}
        })

        if(!user){
            return res.status(404).json({
                message: "User not found. Please signup first"
            })
        }

        const password_correct = await bcrypt.compare(password, user.password);

        if(!password_correct){
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const jwtSecret = process.env.JWT_SECRET;

        if(!jwtSecret){
            return res.status(505).json({
                message: "JWT secret os not configured"
            })
        }

        const token = jwt.sign(
            {userId: user.id},
            jwtSecret,
            {expiresIn: "1d"}
        )

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        })

    } catch (error) {

        console.log("Login Error:", error);

        return res.status(500).json({
            message: "Internal Server error"
        })
        
    }
}