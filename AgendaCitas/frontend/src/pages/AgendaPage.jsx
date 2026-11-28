
import { useState } from "react";
import "../styles/agenda.css";

export default function AgendaPage() {
  const [fecha, setFecha] = useState(new Date());

  function cambiarSemana(dias) {
    const nuevaFecha = new Date(fecha);
    nuevaFecha.setDate(nuevaFecha.getDate() + dias);
    setFecha(nuevaFecha);
  }

  const inicioSemana = new Date(fecha);
  const diaSemana = (inicioSemana.getDay() + 6) % 7;
  inicioSemana.setDate(inicioSemana.getDate() - diaSemana);

  const dias = Array.from({ length: 7 }, (_, i) => {
    const dia = new Date(inicioSemana);
    dia.setDate(inicioSemana.getDate() + i);
    return dia;
  });

  const nombresDias = [
    "Lunes", "Martes", "Miércoles", "Jueves",
    "Viernes", "Sábado", "Domingo"
  ];

  return (
    <main className="agenda-page">
      <header className="agenda-header">
        <div>
          <h1>Agenda de citas</h1>
          <p>Organiza y consulta las citas de tu equipo.</p>
        </div>

        <button onClick={() => cambiarSemana(-7)}>
          ← Semana anterior
        </button>

        <button onClick={() => cambiarSemana(7)}>
          Semana siguiente →
        </button>
      </header>

      <section className="agenda-grid">
        {dias.map((dia, i) => (
          <div className="agenda-day" key={dia.toISOString()}>
            <strong>{nombresDias[i]}</strong>
            <span>{dia.getDate()}</span>
          </div>
        ))}
      </section>
    </main>
  );
}
