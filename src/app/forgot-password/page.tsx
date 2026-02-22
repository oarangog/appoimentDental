"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("loading");
        setMessage("");

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Error al solicitar reestablecimiento");
            }

            setStatus("success");
            setMessage(data.message);
        } catch (err: any) {
            setStatus("error");
            setMessage(err.message);
        }
    };

    return (
        <div style={{ maxWidth: "450px", margin: "4rem auto" }} className="animate-fade-in">
            <div className="card glass-panel">
                <h1 style={{ marginBottom: "0.5rem", textAlign: "center" }}>Recuperación</h1>
                <p style={{ color: "var(--text-light)", textAlign: "center", marginBottom: "2rem" }}>
                    Ingresa tu correo para recibir un enlace seguro de restablecimiento de contraseña.
                </p>

                {status === "success" ? (
                    <div style={{ textAlign: "center", padding: "1rem" }}>
                        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📬</div>
                        <h3 style={{ color: "#10b981", marginBottom: "1rem" }}>¡Solicitud Enviada!</h3>
                        <p style={{ marginBottom: "2rem", color: "var(--text-light)" }}>{message}</p>
                        <Link href="/login" className="btn-secondary" style={{ width: "100%", display: "block", textAlign: "center" }}>
                            Volver al inicio de sesión
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Correo Electrónico</label>
                            <input
                                id="email"
                                type="email"
                                className="input-field"
                                placeholder="Registrado en la clínica"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {status === "error" && <p className="error-message" style={{ marginBottom: "1rem" }}>{message}</p>}

                        <button
                            type="submit"
                            className="btn-primary"
                            style={{ width: "100%" }}
                            disabled={status === "loading"}
                        >
                            {status === "loading" ? "Procesando..." : "Enviar enlace de recuperación"}
                        </button>
                    </form>
                )}

                {status !== "success" && (
                    <p style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.95rem" }}>
                        <Link href="/login" style={{ fontWeight: 600, color: "var(--text-light)" }}>← Regresar Atrás</Link>
                    </p>
                )}
            </div>
        </div>
    );
}
