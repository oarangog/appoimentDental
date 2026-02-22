import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BookingFormClient from "./BookingFormClient";

export default async function BookingPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Ensure there are some dentists available, if DB is empty add a dummy one
    let activeDentists = await prisma.dentist.findMany({
        where: { isActive: true },
    });

    if (activeDentists.length === 0) {
        // Seed default dentists if none exist just for the prototype
        const newDentist = await prisma.dentist.create({
            data: {
                name: "Dr. Francisco Santacruz",
                specialty: "Odontología General",
            }
        });
        const newDentist2 = await prisma.dentist.create({
            data: {
                name: "Dra. María González",
                specialty: "Ortodoncia y Estética",
            }
        });
        activeDentists = [newDentist, newDentist2];
    }

    // Types of services offered
    const serviceTypes = [
        "Revisión General",
        "Primera Vez",
        "Limpieza Dental",
        "Seguimiento de Tratamiento",
        "Ortodoncia",
        "Blanqueamiento",
        "Extracción",
        "Emergencia Dental"
    ];

    return (
        <div className="animate-fade-in container" style={{ maxWidth: "800px", marginTop: "2rem", marginBottom: "4rem" }}>
            <h1 style={{ marginBottom: "0.5rem" }}>Agendar Nueva Cita</h1>
            <p style={{ color: "var(--text-light)", marginBottom: "2rem" }}>
                Por favor completa el formulario a continuación para solicitar tu cita médica.
                Recibirás una confirmación en tu correo una vez sea aprobada por nuestro equipo.
            </p>

            <BookingFormClient
                patientId={session.user.id}
                dentists={activeDentists}
                serviceTypes={serviceTypes}
            />
        </div>
    );
}
