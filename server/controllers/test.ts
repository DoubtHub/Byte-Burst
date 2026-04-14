import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma.js";

export const registerForEvent = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Please login first" })

        const { eventId, teamName } = req.body
        if (!eventId) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Event ID is required" })


        // Check already registered
        const existing = await prisma.registration.findUnique({
            where: { userId_eventId: { userId, eventId } }
        })
        if (existing) return res.status(StatusCodes.CONFLICT).json({ message: "Already registered for this event" })

        // ── Solo Event ───────────────────────────────────────────────
        const registration = await prisma.registration.create({
            data: { userId, eventId }
        })

        return res.status(StatusCodes.CREATED).json({
            message: "Registered successfully",
            registration
        })

    } catch (error: any) {
        console.error(error.code || error.message)
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message })
    }
}