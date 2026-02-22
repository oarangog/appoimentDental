"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboardClient({
    initialAppointments,
    dentists,
    serviceTypes
}: {
    initialAppointments: any[],
    dentists: any[],
    serviceTypes: string[]
}) {
    const router = useRouter();
    const [appointments, setAppointments] = useState(initialAppointments);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Edit Form State
    const [editForm, setEditForm] = useState<any>({});

    const startEditing = (appt: any) => {
        setEditingId(appt.id);
        const isoDate = new Date(appt.date).toISOString().split('T')[0];
        setEditForm({
            dentistId: appt.dentistId,
            serviceType: appt.serviceType,
            date: isoDate,
            time: appt.time
        });
    };

    const handleAction = async (id: string, newStatus: string) => {
        setLoadingId(id);
        try {
            const payload = newStatus ? { status: newStatus } : editForm;

            const res = await fetch(`/api/appointments/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Error al actualizar la cita");

            const updatedData = await res.json();

            setAppointments((prev: any[]) => prev.map((a: any) => a.id === id ? updatedData.appointment : a));
            if (!newStatus) {
                setEditingId(null);
                alert("Cita actualizada exitosamente");
            }
            router.refresh();
        } catch (error) {
            alert("Hubo un problema actualizando la cita. Por favor intenta de nuevo.");
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {appointments.length === 0 ? (
                <p style={{ color: "var(--text-light)", textAlign: "center", marginTop: "2rem" }}>
                    No hay citas programadas por el momento.
                </p>
            ) : (
                appointments.map((appt: any) => (
                    <div key={appt.id} className="card glass-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        {editingId === appt.id ? (
                            <div style={{ padding: "1rem", background: "var(--background)", borderRadius: "var(--radius-md)", width: "100%", marginTop: "1rem" }}>
                                <h4 style={{ marginBottom: "1rem" }}>Editar Detalles de la Cita</h4>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                                    <div className="form-group">
                                        <label className="form-label" style={{ fontSize: "0.85rem" }}>Especialista</label>
                                        <select
                                            className="input-field"
                                            value={editForm.dentistId || ""}
                                            onChange={(e) => setEditForm({ ...editForm, dentistId: e.target.value })}
                                        >
                                            {dentists.map((d) => (
                                                <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" style={{ fontSize: "0.85rem" }}>Tratamiento</label>
                                        <select
                                            className="input-field"
                                            value={editForm.serviceType || ""}
                                            onChange={(e) => setEditForm({ ...editForm, serviceType: e.target.value })}
                                        >
                                            {serviceTypes.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" style={{ fontSize: "0.85rem" }}>Fecha</label>
                                        <input
                                            type="date"
                                            className="input-field"
                                            value={editForm.date || ""}
                                            onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" style={{ fontSize: "0.85rem" }}>Hora</label>
                                        <input
                                            type="time"
                                            step="1800"
                                            className="input-field"
                                            value={editForm.time || ""}
                                            onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
                                    <button className="btn-secondary" style={{ padding: "0.5rem 1rem" }} onClick={() => setEditingId(null)}>Cancelar</button>
                                    <button className="btn-primary" style={{ padding: "0.5rem 1rem" }} onClick={() => handleAction(appt.id, "")} disabled={loadingId === appt.id}>Guardar Cambios</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div>
                                    <h3 style={{ marginBottom: "0.25rem" }}>{appt.serviceType} <span style={{ fontSize: "0.9rem", color: "var(--text-light)", fontWeight: 400 }}>• {appt.patient.name}</span></h3>
                                    <p style={{ color: "var(--text-light)", fontSize: "0.9rem" }}>
                                        Odontólogo: {appt.dentist.name} | Paciente Teléfono: {appt.patient.phone || "No Registrado"}
                                    </p>
                                    <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
                                        <span style={{ fontSize: "0.9rem", color: "var(--text-main)", fontWeight: 500 }}>
                                            📅 {new Date(appt.date).toLocaleDateString()} a las ⏰ {appt.time}
                                        </span>
                                        <span style={{
                                            padding: "0.15rem 0.5rem",
                                            borderRadius: "2rem",
                                            fontSize: "0.75rem",
                                            fontWeight: 600,
                                            backgroundColor: appt.status === "PENDIENTE" ? "#fef3c7" : appt.status === "APROBADA" ? "#dcfce3" : "#fee2e2",
                                            color: appt.status === "PENDIENTE" ? "#b45309" : appt.status === "APROBADA" ? "#166534" : "#991b1b"
                                        }}>
                                            {appt.status}
                                        </span>
                                    </div>
                                    {appt.notes && (
                                        <div style={{ marginTop: "0.5rem", padding: "0.5rem", background: "rgba(0,0,0,0.03)", borderRadius: "var(--radius-sm)", fontSize: "0.85rem", fontStyle: "italic" }}>
                                            " {appt.notes} "
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: "flex", gap: "0.5rem", flexDirection: "column", alignItems: "flex-end" }}>
                                    {appt.status === "PENDIENTE" && (
                                        <div style={{ display: "flex", gap: "0.5rem" }}>
                                            <button
                                                className="btn-primary"
                                                style={{ backgroundColor: "#10b981", padding: "0.5rem 1rem", fontSize: "0.9rem" }}
                                                onClick={() => handleAction(appt.id, "APROBADA")}
                                                disabled={loadingId === appt.id}
                                            >
                                                ✓ Aprobar
                                            </button>
                                            <button
                                                className="btn-secondary"
                                                style={{ borderColor: "#ef4444", color: "#ef4444", padding: "0.5rem 1rem", fontSize: "0.9rem" }}
                                                onClick={() => handleAction(appt.id, "RECHAZADA")}
                                                disabled={loadingId === appt.id}
                                            >
                                                ✕ Rechazar
                                            </button>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => startEditing(appt)}
                                        className="btn-secondary"
                                        style={{ padding: "0.25rem 0.75rem", fontSize: "0.8rem", marginTop: "0.5rem" }}
                                        disabled={loadingId === appt.id}
                                    >
                                        ✏️ Editar Cita
                                    </button>
                                </div>
                            </>
                        )}

                    </div>
                ))
            )}
        </div>
    );
}
