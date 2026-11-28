import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import '../styles/RecordsPage.css';

function normalizeSearch(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
}

function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(value) {
  const [hour, minutes] = value.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minutes).padStart(2, '0')}`;
}

function getDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function escapeCsvValue(value) {
  let text = String(value ?? '');
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export default function RecordsPage() {
  const navigate = useNavigate();
  const { appointments } = useOutletContext();
  const [search, setSearch] = useState('');
  const [exportDate, setExportDate] = useState(() => getDateInputValue(new Date()));
  const normalizedSearch = normalizeSearch(search.trim());
  const exportAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.date === exportDate)
      .sort((first, second) => first.time.localeCompare(second.time));
  }, [appointments, exportDate]);
  const filteredAppointments = useMemo(() => {
    return [...appointments]
      .sort((first, second) => {
        const firstCreated = Date.parse(first.createdAt) || 0;
        const secondCreated = Date.parse(second.createdAt) || 0;
        return secondCreated - firstCreated;
      })
      .filter((appointment) => {
        if (!normalizedSearch) return true;

        const searchableValues = [
          appointment.firstName,
          appointment.lastName,
          `${appointment.firstName} ${appointment.lastName}`,
          appointment.phone,
        ];
        return searchableValues.some((value) =>
          normalizeSearch(value).includes(normalizedSearch),
        );
      });
  }, [appointments, normalizedSearch]);
  const visibleAppointments = filteredAppointments.slice(0, 6);

  function downloadCsv() {
    const rows = [
      ['Fecha', 'Hora', 'Nombre', 'Apellido', 'Edad', 'Celular', 'Lugar', 'Registró'],
      ...exportAppointments.map((appointment) => [
        formatDate(appointment.date),
        formatTime(appointment.time),
        appointment.firstName,
        appointment.lastName,
        appointment.age,
        appointment.phone,
        appointment.place,
        appointment.registeredBy,
      ]),
    ];
    const csv = `\uFEFFsep=;\r\n${rows
      .map((row) => row.map(escapeCsvValue).join(';'))
      .join('\r\n')}`;
    const file = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const fileUrl = URL.createObjectURL(file);
    const downloadLink = document.createElement('a');
    downloadLink.href = fileUrl;
    downloadLink.download = `registro-citas-${exportDate}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 0);
  }

  return (
    <main className="records-page">
      <div className="records-shell">
        <header className="records-header">
          <button
            type="button"
            className="records-back"
            onClick={() => navigate('/schedule')}
          >
            ← Volver a agenda
          </button>
          <ThemeToggle />
        </header>

        <section className="records-content" aria-labelledby="records-title">
          <div className="records-heading">
            <h1 id="records-title">Registro de citas</h1>
            <p>Consulta los seis registros más recientes o busca una cita.</p>
          </div>

          <section className="records-export" aria-labelledby="records-export-title">
            <div className="records-export-heading">
              <h2 id="records-export-title">Descargar por fecha</h2>
              <p>Selecciona un día para exportar todas sus citas.</p>
            </div>
            <div className="records-export-controls">
              <label>
                <span>Fecha</span>
                <input
                  type="date"
                  value={exportDate}
                  onChange={(event) => setExportDate(event.target.value)}
                />
              </label>
              <p className="records-export-count" role="status">
                {exportAppointments.length} cita{exportAppointments.length === 1 ? '' : 's'}
              </p>
              <div className="records-export-actions">
                <button
                  type="button"
                  className="records-export-button"
                  onClick={downloadCsv}
                  disabled={exportAppointments.length === 0}
                >
                  Descargar Excel (CSV)
                </button>
                <button
                  type="button"
                  className="records-export-button secondary"
                  onClick={() => window.print()}
                  disabled={exportAppointments.length === 0}
                >
                  Imprimir / Guardar PDF
                </button>
              </div>
            </div>
            <p className="records-export-help">
              El archivo CSV se abre en Excel. Para el PDF, elige “Guardar como PDF” en la ventana de impresión.
            </p>
          </section>

          <label className="records-search">
            <span>Buscar por nombre, apellido o celular</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Escribe nombre, apellido o celular"
            />
          </label>

          <p className="records-count" role="status">
            {normalizedSearch
              ? `${filteredAppointments.length} resultado${filteredAppointments.length === 1 ? '' : 's'}`
              : `Mostrando ${visibleAppointments.length} de ${appointments.length} registros`}
          </p>

          {visibleAppointments.length === 0 ? (
            <p className="records-empty">
              {normalizedSearch
                ? 'No se encontraron registros con esa búsqueda.'
                : 'Todavía no hay citas registradas.'}
            </p>
          ) : (
            <div className="records-list">
              {visibleAppointments.map((appointment) => (
                <article className="record-card" key={appointment.id}>
                  <div className="record-heading">
                    <div>
                      <h2>{appointment.firstName} {appointment.lastName}</h2>
                      <p>{appointment.place || 'Lugar no especificado'}</p>
                    </div>
                    <time className="record-time">{formatTime(appointment.time)}</time>
                  </div>

                  <dl className="record-details">
                    <div>
                      <dt>Fecha</dt>
                      <dd>{formatDate(appointment.date)}</dd>
                    </div>
                    <div>
                      <dt>Edad</dt>
                      <dd>{appointment.age ? `${appointment.age} años` : 'No especificada'}</dd>
                    </div>
                    <div>
                      <dt>Celular</dt>
                      <dd>{appointment.phone}</dd>
                    </div>
                    <div>
                      <dt>Registró</dt>
                      <dd>{appointment.registeredBy}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="records-print-report" aria-hidden="true">
          <h1>Registro de citas</h1>
          <p>Fecha: {formatDate(exportDate)}</p>
          <p>Total de citas: {exportAppointments.length}</p>
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Edad</th>
                <th>Celular</th>
                <th>Lugar</th>
                <th>Registró</th>
              </tr>
            </thead>
            <tbody>
              {exportAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{formatTime(appointment.time)}</td>
                  <td>{appointment.firstName}</td>
                  <td>{appointment.lastName}</td>
                  <td>{appointment.age || 'No especificada'}</td>
                  <td>{appointment.phone}</td>
                  <td>{appointment.place || 'No especificado'}</td>
                  <td>{appointment.registeredBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
