"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, phone }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Error al registrarse");
            }

            // Automatically log them in after registration
            const signInRes = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (signInRes?.error) {
                throw new Error(signInRes.error);
            }

            router.push("/");
            router.refresh();
        } catch (err: any) {
            setError(err.message);
            setIsLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: "450px", margin: "4rem auto" }} className="animate-fade-in">
            <div className="card glass-panel">
                <h1 style={{ marginBottom: "0.5rem", textAlign: "center" }}>Crear Cuenta</h1>
                <p style={{ color: "var(--text-light)", textAlign: "center", marginBottom: "2rem" }}>
                    Regístrate para poder agendar tus citas odontológicas
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="name">Nombre Completo</label>
                        <input
                            id="name"
                            type="text"
                            className="input-field"
                            placeholder="Juan Pérez"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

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
                        <label className="form-label" htmlFor="phone">Teléfono de Contacto</label>
                        <input
                            id="phone"
                            type="tel"
                            className="input-field"
                            placeholder="+593 000 0000"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Contraseña</label>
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

                    {error && <p className="error-message" style={{ marginBottom: "1rem" }}>{error}</p>}

                    <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={isLoading}>
                        {isLoading ? "Creando cuenta..." : "Registrarse"}
                    </button>
                </form>

                <p style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.95rem" }}>
                    ¿Ya tienes cuenta? <Link href="/login" style={{ fontWeight: 600 }}>Inicia sesión aquí</Link>
                </p>
            </div>
        </div>
    );
}
