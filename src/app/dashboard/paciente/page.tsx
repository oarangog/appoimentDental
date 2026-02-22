import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default async function PatientDashboard() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    const appointments = await prisma.appointment.findMany({
        where: { patientId: session.user.id },
        include: {
            dentist: true,
        },
        orderBy: { date: "desc" },
    });

    return (
        <div className="container animate-fade-in" style={{ marginTop: "2rem", marginBottom: "4rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                <h1>Mis Citas Médicas</h1>
                <div style={{ display: "flex", gap: "1rem" }}>
                    <Link href="/book" className="btn-primary">Nueva Cita</Link>
                    <LogoutButton />
                </div>
            </div>

            {appointments.length === 0 ? (
                <div className="card glass-panel" style={{ textAlign: "center", padding: "4rem 2rem" }}>
                    <div style={{ fontSize: "3rem", marginBottom: "1rem", color: "var(--text-light)" }}>📅</div>
                    <h3>Aún no tienes citas registradas</h3>
                    <p style={{ color: "var(--text-light)", marginBottom: "1.5rem" }}>
                        Agenda tu primera visita odontológica para poder verla aquí.
                    </p>
                </div>
            ) : (
                <div style={{ display: "grid", gap: "1.5rem" }}>
                    {appointments.map((appt: any) => (
                        <div key={appt.id} className="card glass-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem" }}>
                            <div>
                                <h3 style={{ marginBottom: "0.25rem" }}>{appt.serviceType}</h3>
                                <p style={{ color: "var(--text-light)" }}>
                                    Con: <strong>{appt.dentist.name}</strong> ({appt.dentist.specialty})
                                </p>
                                <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
                                    <span style={{ fontSize: "0.9rem", color: "var(--text-main)" }}>
                                        📅 {new Date(appt.date).toLocaleDateString()}
                                    </span>
                                    <span style={{ fontSize: "0.9rem", color: "var(--text-main)" }}>
                                        ⏰ {appt.time}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <span style={{
                                    padding: "0.5rem 1rem",
                                    borderRadius: "2rem",
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                    backgroundColor: appt.status === "PENDIENTE" ? "#fef3c7" : appt.status === "APROBADA" ? "#dcfce3" : "#fee2e2",
                                    color: appt.status === "PENDIENTE" ? "#b45309" : appt.status === "APROBADA" ? "#166534" : "#991b1b"
                                }}>
                                    {appt.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
