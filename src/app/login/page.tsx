"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const res = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        if (res?.error) {
            setError(res.error);
            setIsLoading(false);
        } else {
            const sessionRes = await fetch("/api/auth/session");
            const session = await sessionRes.json();

            if (session?.user?.role === "AUXILIAR" || session?.user?.role === "ADMIN") {
                router.push("/dashboard/admin");
            } else {
                router.push("/dashboard/paciente");
            }
            router.refresh();
        }
    };

    return (
        <div style={{ maxWidth: "450px", margin: "4rem auto" }} className="animate-fade-in">
            <div className="card glass-panel">
                <h1 style={{ marginBottom: "0.5rem", textAlign: "center" }}>Bienvenido de nuevo</h1>
                <p style={{ color: "var(--text-light)", textAlign: "center", marginBottom: "2rem" }}>
                    Ingresa a tu cuenta para gestionar tus citas
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Correo Electrónico</label>
                        <input
                            id="email"
                            type="email"
                            className="input-field"
                            placeholder="tu@correo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <label className="form-label" htmlFor="password" style={{ marginBottom: 0 }}>Contraseña</label>
                            <Link href="/forgot-password" style={{ fontSize: "0.85rem", color: "var(--primary-color)", fontWeight: "500" }}>¿Olvidaste tu contraseña?</Link>
                        </div>
                        <input
                            id="password"
                            type="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="error-message" style={{ marginBottom: "1rem" }}>{error}</p>}

                    <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={isLoading}>
                        {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
                    </button>
                </form>

                <p style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.95rem" }}>
                    ¿No tienes una cuenta? <Link href="/register" style={{ fontWeight: 600 }}>Regístrate aquí</Link>
                </p>
            </div>
        </div>
    );
}
