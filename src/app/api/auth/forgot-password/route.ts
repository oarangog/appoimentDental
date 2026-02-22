import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ message: "Correo electrónico requerido" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // No queremos decirle al cliente que el usuario existe o no, para no permitir email enumeration.
            return NextResponse.json({ message: "Si este correo está registrado, se ha enviado un enlace." }, { status: 200 });
        }

        // Generate a random token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour token

        await prisma.user.update({
            where: { email },
            data: { resetToken, resetTokenExpiry }
        });

        // Enviar correo
        // Usamos NEXTAUTH_URL para saber en qué dominio estamos (o fallamos por default localhost)
        const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
        const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

        await sendPasswordResetEmail(user.email, resetUrl);

        return NextResponse.json({ message: "Si este correo está registrado, se ha enviado un enlace." }, { status: 200 });

    } catch (error) {
        console.error("Error validando Forgot Password", error);
        return NextResponse.json(
            { message: "Error interno del servidor" },
            { status: 500 }
        );
    }
}
