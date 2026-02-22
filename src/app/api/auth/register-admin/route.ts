import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        const { name, email, password, adminSecret } = await req.json();

        if (!name || !email || !password || !adminSecret) {
            return NextResponse.json(
                { message: "Faltan campos obligatorios" },
                { status: 400 }
            );
        }

        // Validar un secreto de administración configurado en las variables de entorno
        // Para no subir secretos al código, usaremos un hardcode simple demostrativo o de env:
        const VALID_SECRET = process.env.ADMIN_REGISTRATION_SECRET || "DDS2026Admin!";
        if (adminSecret !== VALID_SECRET) {
            return NextResponse.json(
                { message: "Código de Autorización Inválido" },
                { status: 401 }
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "El correo electrónico ya está registrado" },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario forzando el rol a AUXILIAR
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "AUXILIAR",
            },
        });

        return NextResponse.json(
            { message: "Auxiliar creado exitosamente", userId: user.id },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error validando registro de admin:", error);
        return NextResponse.json(
            { message: "Error interno del servidor" },
            { status: 500 }
        );
    }
}
