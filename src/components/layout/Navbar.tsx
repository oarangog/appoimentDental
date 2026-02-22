"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
    const { data: session, status } = useSession();

    return (
        <header className="navbar">
            <Link href="/" className="brand">
                <span style={{ fontSize: "1.8rem" }}>🦷</span>
                DDS Santacruz
            </Link>

            <nav style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                {status === "loading" ? (
                    <span style={{ color: "var(--text-light)" }}>Cargando...</span>
                ) : session ? (
                    <>
                        <span style={{ fontWeight: 500, marginRight: "1rem" }}>
                            Hola, {session.user?.name}
                        </span>
                        {/* Show Dashboard based on Role */}
                        {(session.user as any)?.role === "AUXILIAR" ? (
                            <Link href="/dashboard/admin" className="btn-secondary">
                                Panel Auxiliar
                            </Link>
                        ) : (
                            <Link href="/dashboard/paciente" className="btn-secondary">
                                Mis Citas
                            </Link>
                        )}
                        <button onClick={() => signOut()} className="btn-secondary" style={{ border: "1px solid #ef4444", color: "#ef4444" }}>
                            Cerrar sesión
                        </button>
                    </>
                ) : (
                    <>
                        <Link href="/login" className="btn-secondary">
                            Iniciar Sesión
                        </Link>
                        <Link href="/register" className="btn-primary">
                            Registrarse
                        </Link>
                    </>
                )}
            </nav>
        </header>
    );
}
