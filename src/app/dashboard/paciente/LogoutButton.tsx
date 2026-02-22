"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
    return (
        <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="btn-secondary"
            style={{ border: "1px solid #ef4444", color: "#ef4444" }}
        >
            Cerrar Sesión
        </button>
    );
}
