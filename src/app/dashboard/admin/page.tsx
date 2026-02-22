import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminDashboardClient from "./AdminDashboardClient";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";

export default async function AdminDashboard() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Comprobar rol de auxiliar/admin
    if ((session.user as any).role !== "AUXILIAR" && (session.user as any).role !== "ADMIN") {
        return (
            <div className="container" style={{ textAlign: "center", marginTop: "4rem" }}>
                <h1>Acceso Denegado</h1>
                <p>No tienes permisos para ver el panel administrativo.</p>
            </div>
        );
    }

    const appointments = await prisma.appointment.findMany({
        include: {
            patient: true,
            dentist: true,
        },
        orderBy: [
            { status: "desc" }, // Pendientes primero, normalmente "PENDIENTE" > "APROBADA" alfabéticamente
            { date: "asc" },
            { time: "asc" }
        ],
    });

    const activeDentists = await prisma.dentist.findMany({
        where: { isActive: true },
    });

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
        <div className="container animate-fade-in" style={{ marginTop: "2rem", marginBottom: "4rem", maxWidth: "900px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                <div>
                    <h1 style={{ marginBottom: "0.25rem" }}>Bandeja de Citas</h1>
                    <p style={{ color: "var(--text-light)" }}>Panel de administración para Auxiliares Odontológicos</p>
                </div>
                <div style={{ display: "flex", gap: "1rem" }}>
                    <Link href="/admin/register" className="btn-primary" style={{ backgroundColor: "#10b981", padding: "0.5rem 1.5rem" }}>
                        + Registrar Personal
                    </Link>
                    <LogoutButton />
                </div>
            </div>

            <AdminDashboardClient
                initialAppointments={appointments}
                dentists={activeDentists}
                serviceTypes={serviceTypes}
            />
        </div>
    );
}
