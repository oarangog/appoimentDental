import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { sendAppointmentEmail } from "@/lib/email";
import { syncAppointmentToEZDental } from "@/lib/ezdental";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || ((session.user as any).role !== "AUXILIAR" && (session.user as any).role !== "ADMIN")) {
            return NextResponse.json({ message: "No autorizado" }, { status: 403 });
        }

        const { id } = await params;
        const { status, dentistId, date, time, serviceType } = await req.json();

        // Extraemos los campos editables que no sean status
        const updateData: any = {};
        if (status && ["APROBADA", "RECHAZADA", "PENDIENTE"].includes(status)) {
            updateData.status = status;
        }
        if (dentistId) updateData.dentistId = dentistId;
        if (date) {
            const parsedDate = new Date(date);
            const day = parsedDate.getUTCDay();
            if (day !== 4 && day !== 0) { // Si el administrador intenta forzar domingo/jueves no lo dejamos.
                updateData.date = parsedDate;
            }
        }
        if (time) updateData.time = time;
        if (serviceType) updateData.serviceType = serviceType;

        const updatedAppointment = await prisma.appointment.update({
            where: { id },
            data: updateData,
            include: {
                patient: true,
                dentist: true,
            }
        });

        // Disparadores Asíncronos post-actualización
        if (status === "APROBADA") {
            // 1. Enviar correo al paciente
            await sendAppointmentEmail(
                updatedAppointment.patient.email,
                updatedAppointment.patient.name,
                updatedAppointment
            );

            // 2. Sincronizar con Easy Dental EZDENTAL a través del puente de base de datos local
            await syncAppointmentToEZDental(updatedAppointment);
        } else if (status === "RECHAZADA") {
            // Notificar rechazo si es necesario (opcional)
            await sendAppointmentEmail(
                updatedAppointment.patient.email,
                updatedAppointment.patient.name,
                updatedAppointment
            );
        }

        return NextResponse.json({ appointment: updatedAppointment }, { status: 200 });
    } catch (error) {
        console.error("Error actualizando cita:", error);
        return NextResponse.json(
            { message: "Error interno del servidor" },
            { status: 500 }
        );
    }
}
