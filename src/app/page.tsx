import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "4rem", marginTop: "2rem" }}>

      {/* Hero Section */}
      <section style={{ textAlign: "center", padding: "4rem 2rem", background: "linear-gradient(to bottom, rgba(37,99,235,0.05), transparent)", borderRadius: "var(--radius-xl)" }}>
        <h1 style={{ fontSize: "3rem", marginBottom: "1.5rem", color: "var(--secondary-color)" }}>
          Tu sonrisa en las <span style={{ color: "var(--primary-color)" }}>mejores manos</span>
        </h1>
        <p style={{ fontSize: "1.2rem", color: "var(--text-light)", maxWidth: "600px", margin: "0 auto 2.5rem" }}>
          Agenda, gestiona y mantén el control de tus tratamientos dentales en la Corporación DDS Francisco Santacruz.
        </p>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          {session ? (
            <Link href="/dashboard/paciente" className="btn-primary" style={{ padding: "1rem 2rem", fontSize: "1.1rem" }}>
              Ir a mi Panel de Control
            </Link>
          ) : (
            <>
              <Link href="/register" className="btn-primary" style={{ padding: "1rem 2rem", fontSize: "1.1rem" }}>
                Comenzar ahora
              </Link>
              <Link href="/login" className="btn-secondary" style={{ padding: "1rem 2rem", fontSize: "1.1rem" }}>
                Ya tengo cuenta
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
        <div className="card">
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📅</div>
          <h3 style={{ marginBottom: "0.5rem" }}>Agendamiento Inteligente</h3>
          <p style={{ color: "var(--text-light)" }}>Escoge a tu profesional favorito y la hora que mejor se adapte a tu rutina, sujeto a disponibilidad en tiempo real.</p>
        </div>
        <div className="card">
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔔</div>
          <h3 style={{ marginBottom: "0.5rem" }}>Recordatorios Automáticos</h3>
          <p style={{ color: "var(--text-light)" }}>Recibe confirmaciones directamente en tu correo en cuanto tu cita sea revisada y aprobada por nuestros auxiliares.</p>
        </div>
        <div className="card">
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>💻</div>
          <h3 style={{ marginBottom: "0.5rem" }}>Integración Total</h3>
          <p style={{ color: "var(--text-light)" }}>Conectado directamente con nuestros sistemas EZDental para ofrecerte la atención más rápida al llegar a tu consulta.</p>
        </div>
      </section>

      {/* Acceso para Especialistas */}
      {!session && (
        <section style={{ textAlign: "center", padding: "3rem", background: "var(--surface-color)", borderRadius: "var(--radius-lg)", border: "1px solid rgba(0,0,0,0.05)", marginTop: "1rem" }}>
          <h3 style={{ marginBottom: "1rem" }}>Acceso para Personal de la Clínica</h3>
          <p style={{ color: "var(--text-light)", marginBottom: "1.5rem" }}>
            Ingresa al panel administrativo para gestionar citas y aprobaciones.
          </p>
          <Link href="/login" className="btn-secondary" style={{ padding: "0.75rem 2rem", fontWeight: 600 }}>
            Ingresar al Panel de Especialistas
          </Link>
        </section>
      )}

    </div>
  );
}
