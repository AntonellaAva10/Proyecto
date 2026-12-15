"use client";

import { useContext, useState } from "react";
import Image from "next/image";
import { AuthContext } from "./context/authcontext";
import { useRouter, usePathname } from "next/navigation";

export default function LayoutInterno({ children }) {
  const { token, usuario, logoutUser } = useContext(AuthContext);

  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const isAuthPage = pathname.startsWith("/auth");

  // Nombre del usuario
  const nombreUsuario =
    usuario?.nombre || usuario?.email || "Usuario";

  // Opciones del menú según el rol
  const opcionesMenu = [
    {
      name: "Dashboard",
      path: "/dashboard",
      roles: ["admin", "tecnico", "cliente"],
    },
    {
      name: "Usuarios",
      path: "/usuarios",
      roles: ["admin"],
    },
    {
      name: "Clientes",
      path: "/clientes",
      roles: ["admin"],
    },
    {
      name: "Máquinas",
      path: "/maquinas",
      roles: ["admin", "tecnico", "cliente"],
    },
    {
      name: "Servicios",
      path: "/servicios",
      roles: ["admin", "tecnico"],
    },
    {
      name: "Técnicos",
      path: "/tecnicos",
      roles: ["admin"],
    },
    {
      name: "Facturas",
      path: "/facturas",
      roles: ["admin"],
    },
    {
      name: "Presupuestos",
      path: "/presupuestos",
      roles: ["admin"],
    },
    {
      name: "Solicitar Presupuesto",
      path: "/presupuestos/solicitar",
      roles: ["cliente"],
    },
    {
      name: "Venta de Repuestos",
      path: "/ventas",
      roles: ["admin", "tecnico"],
    },
    {
      name: "Informes de Servicios",
      path: "/informes",
      roles: ["admin", "tecnico", "cliente"],
    },
  ];

  // Filtrar opciones según el usuario
  const opcionesVisibles = opcionesMenu.filter((item) =>
    item.roles.includes(usuario?.rol)
  );

  // Icono hamburguesa
  const MenuIcon = ({ open }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className="w-6 h-6 transition-transform duration-300 text-[var(--brand)]"
      style={{
        transform: open ? "rotate(90deg)" : "rotate(0deg)",
      }}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );

  return (
    <div className="bg-[var(--background)] min-h-screen flex flex-col">

      {/* Overlay */}
      {sidebarOpen && token && !isAuthPage && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-[#0e4d31]/20 backdrop-blur-lg z-40 transition-opacity duration-300"
        />
      )}

      {/* Botón hamburguesa */}
      {token && !isAuthPage && (
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hamburger fixed top-3 left-6 z-50 bg-[var(--surface)] shadow-lg p-4 rounded-lg hover:bg-[var(--secondary)] transition-transform duration-300"
        >
          <MenuIcon open={sidebarOpen} />
        </button>
      )}

      {/* Sidebar */}
      {token && !isAuthPage && (
        <aside
          className={`fixed top-0 left-0 h-full w-64 bg-[var(--surface)] shadow-lg p-6 z-50 border-r border-[var(--border)]
            transform transition-transform duration-300 ease-in-out
            ${
              sidebarOpen
                ? "translate-x-0"
                : "-translate-x-full"
            }`}
        >
          <h2 className="text-2xl font-bold mb-8 text-[var(--brand)]">
            Menú
          </h2>

          <ul className="flex flex-col gap-4 mt-4">

            {/* Opciones según el rol */}
            {opcionesVisibles.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => {
                    router.push(item.path);
                    setSidebarOpen(false);
                  }}
                  className={`w-full text-left py-3 px-4 rounded transition-colors duration-200 font-medium
                    ${
                      pathname === item.path
                        ? "active bg-[var(--active-bg)] text-[var(--brand)]"
                        : "hover:bg-[var(--secondary)]"
                    }`}
                >
                  {item.name}
                </button>
              </li>
            ))}

            {/* Cerrar sesión */}
            <li>
              <button
                onClick={() => {
                  logoutUser();
                  setSidebarOpen(false);
                }}
                className="logout mt-6 w-full text-left py-3 px-4 rounded hover:bg-[var(--danger-bg-hover)] text-[var(--danger-text)] font-medium transition-colors duration-200"
              >
                Cerrar sesión
              </button>
            </li>

          </ul>
        </aside>
      )}

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-[var(--surface)] shadow flex items-center justify-end px-6 md:px-12 z-30">

        {/* Logo */}
        <div
          className={`logo-wrap mr-auto flex items-center ${
            token && !isAuthPage ? "ml-16" : ""
          }`}
        >
          <Image
            src="/logo.png"
            alt="WITECH"
            width={160}
            height={113}
            priority
            className="logo"
          />
        </div>

        {!token ? (
          <>
            {/* Iniciar sesión */}
            <button
              onClick={() => router.push("/auth/login")}
              className="hdr-btn-primary bg-[var(--verde-oscuro)] text-white px-6 py-3 rounded-lg hover:bg-[var(--primary-hover)] transition-colors duration-200 font-semibold"
            >
              Iniciar sesión
            </button>

            {/* Registrarse */}
            <button
              onClick={() => router.push("/auth/register")}
              className="hdr-btn-secondary ml-4 bg-[var(--verde-suave)] text-[#0e4d31] px-6 py-3 rounded-lg hover:bg-[var(--verde-claro)] transition-colors duration-200 font-semibold"
            >
              Registrarse
            </button>
          </>
        ) : (
          /* Usuario autenticado */
          <div className="relative">

            <button
              className="user-button flex items-center gap-2 px-4 py-2 bg-[var(--verde-suave)] text-[#0e4d31] rounded-lg shadow hover:bg-[var(--verde-claro)] transition font-medium"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {nombreUsuario}
              <span>
                {showDropdown ? "▲" : "▼"}
              </span>
            </button>

            {showDropdown && (
              <div className="user-dropdown absolute right-0 mt-2 w-52 bg-[var(--surface)] shadow-lg rounded-lg py-2 z-50 border border-[var(--border)]">

                <div className="px-4 py-2 border-b border-[var(--border)]">
                  <p className="font-semibold text-[var(--foreground)]">
                    {usuario?.nombre}
                  </p>

                  <p className="text-sm text-[var(--foreground)] opacity-70">
                    {usuario?.email}
                  </p>

                  <p className="text-sm text-[var(--brand)] capitalize">
                    {usuario?.rol}
                  </p>
                </div>

                <button
                  onClick={() => {
                    logoutUser();
                    setShowDropdown(false);
                  }}
                  className="logout w-full text-left px-4 py-2 hover:bg-[var(--danger-bg)] text-[var(--danger-text)] font-medium transition-colors duration-200"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}

      </header>

      {/* Contenido */}
      <main
        className={`flex-1 p-8 transition-all ${
          !isAuthPage ? "pt-28" : "pt-0"
        } w-full text-[var(--foreground)]`}
      >
        {children}
      </main>

    </div>
  );
}