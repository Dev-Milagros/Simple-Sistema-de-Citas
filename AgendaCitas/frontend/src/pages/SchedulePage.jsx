import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import '../styles/SchedulePage.css';
import ThemeToggle from '../components/ThemeToggle';
import { createAppointment, updateAppointment } from '../services/api';

const FIRST_SCHEDULE_HOUR = 8;
const LAST_SCHEDULE_HOUR = 19;

const defaultSchedule = Array.from(
  { length: LAST_SCHEDULE_HOUR - FIRST_SCHEDULE_HOUR + 1 },
  (_, index) => {
    const hour = FIRST_SCHEDULE_HOUR + index;
    const time = `${String(hour).padStart(2, '0')}:00`;
    return { id: `empty-${hour}`, time };
  },
);

const appointmentTimes = Array.from(
  { length: LAST_SCHEDULE_HOUR - FIRST_SCHEDULE_HOUR + 1 },
  (_, index) => {
    const hour = FIRST_SCHEDULE_HOUR + index;
    return `${String(hour).padStart(2, '0')}:00`;
  },
);

function formatTime(time) {
  const [hour, minutes] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minutes).padStart(2, '0')}`;
}

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateValue(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatAppointmentDetails(appointment) {
  return [
    appointment.age ? `${appointment.age} años` : '',
    appointment.phone,
    appointment.place,
    `Registró: ${appointment.registeredBy}`,
  ].filter(Boolean).join(' · ');
}

export default function SchedulePage() {
  const navigate = useNavigate();
  const { appointments, setAppointments } = useOutletContext();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => toDateValue(new Date()));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    if (!isFormOpen && !isCalendarOpen && !isMenuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setIsFormOpen(false);
        setEditingAppointmentId(null);
        setIsCalendarOpen(false);
        setIsMenuOpen(false);
      }
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isFormOpen, isCalendarOpen, isMenuOpen]);

  const selectedDateObject = fromDateValue(selectedDate);
  const selectedDayIndex = (selectedDateObject.getDay() + 6) % 7;
  const weekStart = new Date(selectedDateObject);
  weekStart.setDate(selectedDateObject.getDate() - selectedDayIndex);
  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const days = dayNames.map((day, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return {
      day,
      date: date.getDate(),
      isoDate: toDateValue(date),
      active: toDateValue(date) === selectedDate,
    };
  });
  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();
  const calendarFirstDay = new Date(calendarYear, calendarMonthIndex, 1);
  const calendarDayOffset = (calendarFirstDay.getDay() + 6) % 7;
  const calendarDaysInMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const calendarCells = Array.from(
    { length: calendarDayOffset + calendarDaysInMonth },
    (_, index) => (
      index < calendarDayOffset
        ? null
        : new Date(calendarYear, calendarMonthIndex, index - calendarDayOffset + 1)
    ),
  );
  const selectedDateAppointments = appointments
    .filter((appointment) => appointment.date === selectedDate)
    .sort((first, second) => first.time.localeCompare(second.time));
  const scheduleItems = [
    ...defaultSchedule,
    ...selectedDateAppointments.map((appointment) => ({
      id: appointment.id,
      time: appointment.time,
      appointment,
    })),
  ].sort((first, second) => first.time.localeCompare(second.time));
  const editingAppointment = appointments.find(
    (appointment) => appointment.id === editingAppointmentId,
  );

  function openCalendar() {
    const date = fromDateValue(selectedDate);
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setIsCalendarOpen(true);
  }

  function openNewAppointment() {
    setEditingAppointmentId(null);
    setSaveError('');
    setIsFormOpen(true);
  }

  function openEditAppointment(appointmentId) {
    setEditingAppointmentId(appointmentId);
    setSaveError('');
    setIsCalendarOpen(false);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingAppointmentId(null);
    setSaveError('');
  }

  function closeCalendar() {
    setIsCalendarOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) return;

    const formData = new FormData(event.currentTarget);
    const appointmentData = {
      date: formData.get('date'),
      firstName: formData.get('firstName').trim(),
      lastName: formData.get('lastName').trim(),
      age: formData.get('age') || null,
      time: formData.get('time'),
      phone: formData.get('phone').trim(),
      place: formData.get('place').trim(),
      registeredBy: formData.get('registeredBy').trim(),
    };

    setSaveError('');
    setIsSaving(true);

    try {
      if (editingAppointmentId) {
        const updatedAppointment = await updateAppointment(
          editingAppointmentId,
          appointmentData,
        );
        setAppointments((currentAppointments) =>
          currentAppointments.map((appointment) =>
            appointment.id === updatedAppointment.id
              ? updatedAppointment
              : appointment,
          ),
        );
      } else {
        const newAppointment = await createAppointment(appointmentData);
        setAppointments((currentAppointments) => [
          newAppointment,
          ...currentAppointments,
        ]);
      }

      setSelectedDate(appointmentData.date);
      closeForm();
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="schedule-page">
      <div className="schedule-card">
        <div>
          <div className="header-actions">
            <div className="header-icon-actions">
              <div className="header-menu">
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Abrir menú"
                  aria-haspopup="menu"
                  aria-expanded={isMenuOpen}
                  aria-controls="schedule-menu"
                  onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                >
                  ☰
                </button>
                {isMenuOpen && (
                  <div className="schedule-menu" id="schedule-menu" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/records');
                      }}
                    >
                      Ver registro
                    </button>
                  </div>
                )}
              </div>
              <button
                className="icon-btn"
                type="button"
                aria-label="Ver calendario"
                title="Ver calendario"
                onClick={openCalendar}
              >
                📅
              </button>
            </div>
            <ThemeToggle />
          </div>

          <div className="days-selector">
            {days.map((item) => (
              <button
                key={item.isoDate}
                type="button"
                className={`day-pill ${item.active ? 'active' : ''}`}
                aria-pressed={item.active}
                onClick={() => setSelectedDate(item.isoDate)}
              >
                <span>{item.day}</span>
                <span className="date">{item.date}</span>
              </button>
            ))}
          </div>

          <div className="schedule-list">
            {scheduleItems.map((item) => (
              <div className="time-slot" key={item.id}>
                <span className="time-label">{formatTime(item.time)}</span>
                {item.appointment ? (
                  <div className="slot-content appointment-entry">
                    <button
                      type="button"
                      className="appointment-name"
                      aria-label={`Editar cita de ${item.appointment.firstName} ${item.appointment.lastName}`}
                      title="Editar cita"
                      onClick={() => openEditAppointment(item.appointment.id)}
                    >
                      {item.appointment.firstName} {item.appointment.lastName}
                    </button>
                    <span>{formatAppointmentDetails(item.appointment)}</span>
                  </div>
                ) : (
                  <div className="slot-content"></div>
                )}
                <div className="status-dot"></div>
              </div>
            ))}
          </div>
        </div>

        <div className="add-button-container">
          <button
            className="btn-add"
            type="button"
            aria-label="Agregar cita"
            title="Agregar cita"
            onClick={openNewAppointment}
          >
            +
          </button>
        </div>
      </div>

      {isCalendarOpen && (
        <div
          className="appointment-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCalendar();
          }}
        >
          <section
            className="appointment-modal calendar-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-title"
          >
            <div className="appointment-modal-header">
              <h2 id="calendar-title">Calendario de citas</h2>
              <button
                type="button"
                className="appointment-close"
                aria-label="Cerrar calendario"
                onClick={closeCalendar}
              >
                ×
              </button>
            </div>

            <div className="calendar-month-navigation">
              <button
                type="button"
                aria-label="Mes anterior"
                onClick={() => setCalendarMonth(
                  (currentMonth) => new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth() - 1,
                    1,
                  ),
                )}
              >
                ‹
              </button>
              <h3>
                {calendarMonth.toLocaleDateString('es', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              <button
                type="button"
                aria-label="Mes siguiente"
                onClick={() => setCalendarMonth(
                  (currentMonth) => new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth() + 1,
                    1,
                  ),
                )}
              >
                ›
              </button>
            </div>

            <div className="calendar-weekdays" aria-hidden="true">
              {dayNames.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="calendar-days-grid">
              {calendarCells.map((date, index) => {
                if (!date) {
                  return <span className="calendar-day-empty" key={`empty-${index}`} />;
                }

                const dateValue = toDateValue(date);
                const hasAppointments = appointments.some(
                  (appointment) => appointment.date === dateValue,
                );

                return (
                  <button
                    className={[
                      'calendar-day',
                      dateValue === selectedDate ? 'selected' : '',
                      hasAppointments ? 'has-appointments' : '',
                    ].filter(Boolean).join(' ')}
                    key={dateValue}
                    type="button"
                    aria-label={date.toLocaleDateString('es', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    aria-pressed={dateValue === selectedDate}
                    onClick={() => setSelectedDate(dateValue)}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>

            <section className="calendar-day-appointments" aria-labelledby="calendar-day-title">
              <h3 id="calendar-day-title">
                Citas del {fromDateValue(selectedDate).toLocaleDateString('es', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              {selectedDateAppointments.length === 0 ? (
                <p className="calendar-empty">No hay citas registradas para este día.</p>
              ) : (
                <div className="calendar-appointments-list">
                  {selectedDateAppointments.map((appointment) => (
                    <article className="calendar-appointment" key={appointment.id}>
                      <div className="calendar-appointment-heading">
                        <time>{formatTime(appointment.time)}</time>
                        <button
                          type="button"
                          className="appointment-name"
                          onClick={() => openEditAppointment(appointment.id)}
                        >
                          {appointment.firstName} {appointment.lastName}
                        </button>
                      </div>
                      <p className="calendar-appointment-details">
                        {formatAppointmentDetails(appointment)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
              <div className="calendar-add-action">
                <button
                  type="button"
                  className="appointment-save"
                  onClick={() => {
                    closeCalendar();
                    openNewAppointment();
                  }}
                >
                  Agregar cita para este día
                </button>
              </div>
            </section>
          </section>
        </div>
      )}

      {isFormOpen && (
        <div
          className="appointment-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="appointment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-form-title"
          >
            <div className="appointment-modal-header">
              <h2 id="appointment-form-title">
                {editingAppointment ? 'Editar cita' : 'Agregar cita'}
              </h2>
              <button
                type="button"
                className="appointment-close"
                aria-label="Cerrar formulario"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="appointment-form-grid">
                <div className="appointment-field">
                  <label htmlFor="appointment-first-name">Nombre (obligatorio)</label>
                  <input id="appointment-first-name" name="firstName" autoComplete="given-name" defaultValue={editingAppointment?.firstName ?? ''} autoFocus required />
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-last-name">Apellido (obligatorio)</label>
                  <input id="appointment-last-name" name="lastName" autoComplete="family-name" defaultValue={editingAppointment?.lastName ?? ''} required />
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-age">Edad (opcional)</label>
                  <input id="appointment-age" name="age" type="number" min="1" max="120" step="1" defaultValue={editingAppointment?.age ?? ''} />
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-time">Hora (obligatoria)</label>
                  <select id="appointment-time" name="time" defaultValue={editingAppointment?.time ?? '08:00'} required>
                    {appointmentTimes.map((time) => (
                      <option key={time} value={time}>{formatTime(time)}</option>
                    ))}
                  </select>
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-date">Fecha (obligatoria)</label>
                  <input
                    id="appointment-date"
                    name="date"
                    type="date"
                    defaultValue={editingAppointment?.date ?? selectedDate}
                    required
                  />
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-phone">Número de celular (obligatorio)</label>
                  <input id="appointment-phone" name="phone" type="tel" autoComplete="tel" defaultValue={editingAppointment?.phone ?? ''} required />
                </div>
                <div className="appointment-field">
                  <label htmlFor="appointment-place">Lugar (opcional)</label>
                  <input id="appointment-place" name="place" defaultValue={editingAppointment?.place ?? ''} />
                </div>
                <div className="appointment-field appointment-field-full">
                  <label htmlFor="appointment-registered-by">Nombre de quien registró la cita (obligatorio)</label>
                  <input id="appointment-registered-by" name="registeredBy" defaultValue={editingAppointment?.registeredBy ?? ''} required />
                </div>
              </div>

              {saveError && <p className="appointment-error" role="alert">{saveError}</p>}

              <div className="appointment-form-actions">
                <button
                  type="button"
                  className="appointment-cancel"
                  onClick={closeForm}
                >
                  Cancelar
                </button>
                <button type="submit" className="appointment-save" disabled={isSaving}>
                  {isSaving
                    ? 'Guardando...'
                    : editingAppointment
                      ? 'Guardar cambios'
                      : 'Guardar cita'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
