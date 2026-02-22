"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dentist } from "@prisma/client";

interface Props {
    patientId: string;
    dentists: Dentist[];
    serviceTypes: string[];
}

export default function BookingFormClient({ patientId, dentists, serviceTypes }: Props) {
    const router = useRouter();

    const [dentistId, setDentistId] = useState(dentists[0]?.id || "");
    const [serviceType, setServiceType] = useState(serviceTypes[0] || "");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");

    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Generar Horarios Disponibles (9 AM a 7 PM - intervalos de 30 mins)
    const generateTimeSlots = () => {
        const slots = [];
        for (let h = 9; h <= 18; h++) {
            slots.push(`${h.toString().padStart(2, "0")}:00`);
            slots.push(`${h.toString().padStart(2, "0")}:30`);
        }
        slots.push("19:00");
        return slots;
    };

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedDate = e.target.value;
        const dateObj = new Date(selectedDate);

        // getUTCDay() avoids timezone shift issues from local string representations
        const day = dateObj.getUTCDay();

        // Thursdays (4) and Sundays (0) are closed
        if (day === 4 || day === 0) {
            setError("Lo sentimos, los jueves y domingos no hay atención. Por favor selecciona otro día.");
            setDate("");
        } else {
            setError("");
            setDate(selectedDate);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !time) {
            setError("La fecha y la hora son obligatorias.");
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            const res = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    patientId,
                    dentistId,
                    serviceType,
                    date: new Date(date).toISOString(), // Parse to ISO
                    time,
                    notes
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Error al solicitar cita");
            }

            // Success, redirect to dashboard or success page
            router.push("/dashboard/paciente?success=1");
        } catch (err: any) {
            setError(err.message);
            setIsSubmitting(false);
        }
    };

    // Restringir a fechas futuras
    const today = new Date().toISOString().split("T")[0];

    return (
        <form onSubmit={handleSubmit} className="card glass-panel" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>

                {/* Especialista */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="dentist">Odontólogo Preferido</label>
                    <select
                        id="dentist"
                        className="input-field"
                        value={dentistId}
                        onChange={e => setDentistId(e.target.value)}
                        required
                    >
                        {dentists.map(d => (
                            <option key={d.id} value={d.id}>{d.name} - {d.specialty}</option>
                        ))}
                    </select>
                </div>

                {/* Servicio */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="service">Tipo de Servicio</label>
                    <select
                        id="service"
                        className="input-field"
                        value={serviceType}
                        onChange={e => setServiceType(e.target.value)}
                        required
                    >
                        {serviceTypes.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>

            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>

                {/* Fecha */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="date">Fecha (Lun-Mié, Vie-Sáb)</label>
                    <input
                        type="date"
                        id="date"
                        className="input-field"
                        min={today}
                        value={date}
                        onChange={handleDateChange}
                        required
                    />
                </div>

                {/* Hora */}
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="time">Hora de Atención (9am - 7pm)</label>
                    <select
                        id="time"
                        className="input-field"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                        required
                        disabled={!date}
                    >
                        <option value="">Seleccione una hora</option>
                        {generateTimeSlots().map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>

            </div>

            {/* Notas adicionales */}
            <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="notes">Notas adicionales (Opcional)</label>
                <textarea
                    id="notes"
                    className="input-field"
                    rows={3}
                    placeholder="¿Algún síntoma específico o comentario para el doctor?"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                />
            </div>

            {error && <div className="error-message" style={{ fontSize: "1rem", padding: "0.5rem", background: "rgba(239, 68, 68, 0.1)", borderRadius: "var(--radius-sm)" }}>⚠ {error}</div>}

            <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn-primary" disabled={isSubmitting || !date}>
                    {isSubmitting ? "Procesando..." : "Solicitar Agendamiento"}
                </button>
            </div>
        </form>
    );
}
