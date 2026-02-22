"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setStatus("error");
            setMessage("Las contraseñas no coinciden");
            return;
        }

        setStatus("loading");
        setMessage("");

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Error token inválido o expirado");
            }

            setStatus("success");
            setMessage(data.message);

            setTimeout(() => {
                router.push("/login");
            }, 3000);

        } catch (err: any) {
            setStatus("error");
            setMessage(err.message);
        }
    };

    if (!token) {
        return (
            <div style={{ textAlign: "center" }}>
                <h3 style={{ color: "#ef4444", marginBottom: "1rem" }}>Enlace Inválido</h3>
                <p>No se encontró un token válido. <Link href="/forgot-password" style={{ color: "var(--primary-color)" }}>Solicita uno nuevo aquí.</Link></p>
            </div>
        );
    }

    return (
        <>
            {status === "success" ? (
                <div style={{ textAlign: "center", padding: "1rem" }}>
                    <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
                    <h3 style={{ color: "#10b981", marginBottom: "1rem" }}>{message}</h3>
                    <p style={{ marginBottom: "2rem", color: "var(--text-light)" }}>Serás redirigido para iniciar sesión en breves segundos...</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Nueva Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            className="input-field"
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="confirmPassword">Confirmar Contraseña</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            className="input-field"
                            placeholder="Repite tu contraseña"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    {status === "error" && <p className="error-message" style={{ marginBottom: "1rem" }}>{message}</p>}

                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ width: "100%", backgroundColor: "#3b82f6" }}
                        disabled={status === "loading"}
                    >
                        {status === "loading" ? "Actualizando..." : "Guardar Nueva Contraseña"}
                    </button>
                </form>
            )}
        </>
    );
}

export default function ResetPasswordPage() {
    return (
        <div style={{ maxWidth: "450px", margin: "4rem auto" }} className="animate-fade-in">
            <div className="card glass-panel" style={{ borderTop: "4px solid #3b82f6" }}>
                <h1 style={{ marginBottom: "0.5rem", textAlign: "center" }}>Nueva Clave</h1>
                <p style={{ color: "var(--text-light)", textAlign: "center", marginBottom: "2rem", fontSize: "0.9rem" }}>
                    Crea una nueva clave segura para reabrir tu cuenta.
                </p>

                <Suspense fallback={<div style={{ textAlign: "center" }}>Verificando enlace...</div>}>
                    <ResetPasswordForm />
                </Suspense>
            </div>
        </div>
    );
}
