
"use client";

import { useEffect, useState } from "react";
import { getInformes } from "@/lib/Informe";
import { useRouter } from "next/navigation";

// Cargar logo de la empresa
const cargarLogo = () => {
  return new Promise((resolve, reject) => {
    const imagen = new Image();

    imagen.src = "/logo.png";

    imagen.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = imagen.naturalWidth;
      canvas.height = imagen.naturalHeight;

      const contexto = canvas.getContext("2d");
      contexto.drawImage(imagen, 0, 0);

      resolve(canvas.toDataURL("image/png"));
    };

    imagen.onerror = () => {
      reject(new Error("No se pudo cargar el logo de la empresa."));
    };
  });
};

export default function ListadoInformes() {
  const [informes, setInformes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const router = useRouter();

  // Obtener informes
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("No hay token de autenticación.");
      setLoading(false);
      return;
    }

    getInformes(token)
      .then((data) => setInformes(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Generar PDF
  const generarPDF = async (i) => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();

      // Paleta de colores
      const verdeOscuro = [35, 90, 65];
      const verdeMedio = [76, 130, 95];
      const verdeClaro = [230, 242, 233];
      const gris = [85, 95, 88];
      const blanco = [255, 255, 255];

      const ancho = doc.internal.pageSize.getWidth();
      const alto = doc.internal.pageSize.getHeight();
      const margen = 20;

      let y = 55;

      // Fondo blanco del encabezado
      doc.setFillColor(...blanco);
      doc.rect(0, 0, ancho, 43, "F");

      // Franja verde lateral
      doc.setFillColor(...verdeOscuro);
      doc.rect(0, 0, 5, 43, "F");

      // Línea verde inferior
      doc.setFillColor(...verdeMedio);
      doc.rect(5, 41, ancho - 5, 2, "F");

      // Logo
      try {
        const logo = await cargarLogo();

        const imagen = new Image();
        imagen.src = logo;

        await new Promise((resolve) => {
          imagen.onload = resolve;
        });

        const logoAncho = 30;
        const logoAlto = Math.min(
          27,
          logoAncho * (imagen.naturalHeight / imagen.naturalWidth)
        );

        doc.addImage(
          logo,
          "PNG",
          margen,
          8,
          logoAncho,
          logoAlto
        );
      } catch (error) {
        console.warn("No se pudo insertar el logo:", error);
      }

      // Nombre de la empresa
      doc.setTextColor(...verdeOscuro);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("Witech company", 58, 19);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...gris);
      doc.text(
        "Servicio técnico y mantenimiento industrial",
        58,
        27
      );

      // Título
      doc.setTextColor(...verdeOscuro);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.text("INFORME TÉCNICO", margen, y);

      y += 12;

      // Número y fecha
      doc.setFontSize(11);
      doc.setTextColor(...gris);
      doc.setFont("helvetica", "bold");

      doc.text(
        `Informe N° ${i.id_informe}`,
        margen,
        y
      );

      const fecha = i.fecha_creacion
        ? new Date(i.fecha_creacion).toLocaleDateString("es-AR")
        : "No disponible";

      doc.setFont("helvetica", "normal");
      doc.text(
        `Fecha: ${fecha}`,
        ancho - margen,
        y,
        { align: "right" }
      );

      y += 12;

      // Línea divisoria
      doc.setDrawColor(...verdeMedio);
      doc.line(margen, y, ancho - margen, y);

      y += 12;

      // Secciones del informe
      const agregarSeccion = (titulo, contenido) => {
        const lineas = doc.splitTextToSize(
          String(contenido || "No disponible"),
          ancho - margen * 2
        );

        const altura = lineas.length * 6;

        // Evitar que una sección quede cortada
        if (y + altura + 25 > alto - 25) {
          doc.addPage();
          y = 25;
        }

        // Fondo verde claro del título
        doc.setFillColor(...verdeClaro);
        doc.roundedRect(
          margen,
          y - 5,
          ancho - margen * 2,
          10,
          2,
          2,
          "F"
        );

        // Título de sección
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...verdeOscuro);
        doc.text(titulo, margen + 3, y + 1);

        y += 13;

        // Contenido
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(...gris);
        doc.text(lineas, margen, y);

        y += altura + 12;
      };

      // 1. Información del servicio
      agregarSeccion(
        "1. INFORMACIÓN DEL SERVICIO",
        `Servicio: #${i.servicio?.id_servicio || "—"}\n` +
        `Técnico responsable: ${
          i.tecnico
            ? `${i.tecnico.nombre} ${i.tecnico.apellido || ""}`
            : "No asignado"
        }\n` +
        `Fecha de inicio: ${
          i.servicio?.fecha_inicio
            ? new Date(i.servicio.fecha_inicio).toLocaleDateString("es-AR")
            : "No disponible"
        }`
      );

      // 2. Descripción del trabajo
      agregarSeccion(
        "2. DESCRIPCIÓN DEL TRABAJO",
        i.descripcion_trabajo
      );

      // 3. Observaciones
      agregarSeccion(
        "3. OBSERVACIONES",
        i.observaciones
      );

      // Firmas
      if (y > alto - 55) {
        doc.addPage();
        y = 30;
      }

      y += 10;

      doc.setDrawColor(...verdeMedio);

      doc.line(margen, y + 20, 85, y + 20);
      doc.line(125, y + 20, ancho - margen, y + 20);

      doc.setFontSize(9);
      doc.setTextColor(...gris);

      doc.text("Firma del técnico", margen, y + 27);
      doc.text("Firma del responsable", 125, y + 27);

      // Pie de página en todas las páginas
      const paginas = doc.internal.getNumberOfPages();

      for (let pagina = 1; pagina <= paginas; pagina++) {
        doc.setPage(pagina);

        const alturaPagina = doc.internal.pageSize.getHeight();

        doc.setDrawColor(...verdeMedio);
        doc.line(
          margen,
          alturaPagina - 17,
          ancho - margen,
          alturaPagina - 17
        );

        doc.setFontSize(8);
        doc.setTextColor(...verdeOscuro);

        doc.text(
          "Witech company | Informe técnico",
          margen,
          alturaPagina - 10
        );

        doc.text(
          `Página ${pagina} de ${paginas}`,
          ancho - margen,
          alturaPagina - 10,
          { align: "right" }
        );
      }

      // Descargar PDF
      doc.save(`Informe_Witech_${i.id_informe}.pdf`);

    } catch (error) {
      console.error("Error generando PDF:", error);
      alert("No se pudo generar el PDF: " + error.message);
    }
  };

  // Cargando
  if (loading) {
    return (
      <p className="p-8 text-gray-800 bg-white">
        Cargando informes...
      </p>
    );
  }

  // Error
  if (error) {
    return (
      <p className="p-8 text-red-600 bg-white">
        {error}
      </p>
    );
  }

  return (
    <div className="p-8 bg-white min-h-screen text-gray-800">

      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Listado de Informes de Servicio
          </h1>

          <p className="text-gray-500 mt-1">
            Gestión y consulta de informes técnicos
          </p>
        </div>

        <button
          className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800 transition"
          onClick={() => router.push("/informes/create")}
        >
          + Crear Informe
        </button>

      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">

        <table className="min-w-full text-gray-800">

          <thead className="bg-green-50 text-green-900">
            <tr>
              {[
                "ID",
                "Servicio",
                "Técnico",
                "Fecha Creación",
                "Acciones",
              ].map((titulo) => (
                <th
                  key={titulo}
                  className="px-4 py-3 border-b border-green-100 text-left font-semibold"
                >
                  {titulo}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="bg-white">

            {informes.length > 0 ? (
              informes.map((i) => (
                <tr
                  key={i.id_informe}
                  className="hover:bg-green-50 border-b border-gray-100 transition"
                >

                  <td className="px-4 py-3">
                    {i.id_informe}
                  </td>

                  <td className="px-4 py-3">
                    {i.servicio
                      ? `#${i.servicio.id_servicio}`
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    {i.tecnico
                      ? `${i.tecnico.nombre} ${i.tecnico.apellido}`
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    {i.fecha_creacion
                      ? new Date(i.fecha_creacion).toLocaleDateString("es-AR")
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">

                      {/* Detalles */}
                      <button
                        onClick={() =>
                          router.push(`/informes/${i.id_informe}/details`)
                        }
                        className="bg-green-100 text-green-800 px-3 py-1 rounded hover:bg-green-200 transition"
                      >
                        Detalles
                      </button>

                      {/* Generar PDF */}
                      <button
                        onClick={() => generarPDF(i)}
                        className="bg-green-700 text-white px-3 py-1 rounded hover:bg-green-800 transition"
                      >
                        Generar PDF
                      </button>

                    </div>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center px-4 py-8 text-gray-500"
                >
                  No hay informes registrados.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>
    </div>
  );
}
