import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { sendNewAppointmentEmail } from "@/lib/email";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ message: "No autorizado" }, { status: 401 });
        }

        const { patientId, dentistId, serviceType, date, time, notes } = await req.json();

        if (!patientId || !dentistId || !date || !time || !serviceType) {
            return NextResponse.json(
                { message: "Faltan campos obligatorios" },
                { status: 400 }
            );
        }

        // Verify day constraints server-side to prevent bypass
        const parsedDate = new Date(date);
        const day = parsedDate.getUTCDay();
        if (day === 4 || day === 0) {
            return NextResponse.json(
                { message: "Los jueves y domingos no hay atención." },
                { status: 400 }
            );
        }

        // Check if slot is already taken for that dentist at that time/date
        const existingAppointments = await prisma.appointment.findMany({
            where: {
                dentistId,
                date: parsedDate,
                time,
                status: { not: "RECHAZADA" } // Pending and Approved are considered taken
            }
        });

        if (existingAppointments.length > 0) {
            return NextResponse.json(
                { message: "Este horario ya está ocupado con el especialista seleccionado." },
                { status: 409 }
            );
        }

        const appointment = await prisma.appointment.create({
            data: {
                patientId,
                dentistId,
                serviceType,
                date: parsedDate,
                time,
                notes,
                status: "PENDIENTE",
            },
            include: { // fetch patient details to send email
                patient: true,
                dentist: true
            }
        });

        // Send email in background
        await sendNewAppointmentEmail(appointment.patient.email, appointment.patient.name, appointment);

        return NextResponse.json({ appointment }, { status: 201 });
    } catch (error: any) {
        console.error("Error creando cita:", error);
        return NextResponse.json(
            { message: "Error interno del servidor al procesar la cita." },
            { status: 500 }
        );
    }
}

export async function GET(req: Request) {
    // Return user's or admin's appointments based on session role
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ message: "No autorizado" }, { status: 401 });
        }

        const role = (session.user as any).role;
        const userId = session.user.id;

        let appointments;
        if (role === "AUXILIAR" || role === "ADMIN") {
            appointments = await prisma.appointment.findMany({
                include: {
                    patient: { select: { name: true, email: true, phone: true } },
                    dentist: { select: { name: true, specialty: true } },
                },
                orderBy: { date: "asc" },
            });
        } else {
            appointments = await prisma.appointment.findMany({
                where: { patientId: userId },
                include: {
                    dentist: { select: { name: true, specialty: true } },
                },
                orderBy: { date: "desc" }, // Show newest first for patient
            });
        }

        return NextResponse.json({ appointments }, { status: 200 });

    } catch (error) {
        console.error("Error obteniendo citas:", error);
        return NextResponse.json(
            { message: "Error interno del servidor." },
            { status: 500 }
        );
    }
}
