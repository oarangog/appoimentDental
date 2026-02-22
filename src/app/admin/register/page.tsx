"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function AdminRegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [adminSecret, setAdminSecret] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/auth/register-admin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, adminSecret }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Error al registrarse");
            }

            const signInRes = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (signInRes?.error) {
                throw new Error(signInRes.error);
            }

            router.push("/dashboard/admin");
            router.refresh();
        } catch (err: any) {
            setError(err.message);
            setIsLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: "450px", margin: "4rem auto" }} className="animate-fade-in">
            <div className="card glass-panel" style={{ borderTop: "4px solid #10b981" }}>
                <h1 style={{ marginBottom: "0.5rem", textAlign: "center" }}>Alta de Personal</h1>
                <p style={{ color: "var(--text-light)", textAlign: "center", marginBottom: "2rem", fontSize: "0.9rem" }}>
                    Portal exclusivo para registro de Auxiliares y Administradores. Requiere código de autorización.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="name">Nombre Completo</label>
                        <input
                            id="name"
                            type="text"
                            className="input-field"
                            placeholder="Ej. Ana Suárez"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Correo Institucional</label>
                        <input
                            id="email"
                            type="email"
                            className="input-field"
                            placeholder="ana@dds-santacruz.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Contraseña de Acceso</label>
                        <input
                            id="password"
                            type="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="secret" style={{ color: "#10b981" }}>
                            🔒 Código de Autorización Administrativa
                        </label>
                        <input
                            id="secret"
                            type="password"
                            className="input-field"
                            placeholder="Ingresa clave secreta maestra"
                            value={adminSecret}
                            onChange={(e) => setAdminSecret(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="error-message" style={{ marginBottom: "1rem", padding: "0.5rem", backgroundColor: "rgba(239,68,68,0.1)", borderRadius: "var(--radius-sm)" }}>⚠ {error}</p>}

                    <button type="submit" className="btn-primary" style={{ width: "100%", backgroundColor: "#10b981" }} disabled={isLoading}>
                        {isLoading ? "Validando credenciales..." : "Registrar Auxiliar"}
                    </button>
                </form>

                <p style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.95rem" }}>
                    ¿Eres paciente? <Link href="/register" style={{ fontWeight: 600 }}>Crea tu cuenta interactiva aquí.</Link>
                </p>
            </div>
        </div>
    );
}
