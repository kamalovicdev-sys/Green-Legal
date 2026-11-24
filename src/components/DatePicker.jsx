import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, BOOKING_WINDOW_DAYS, isBookableDate, tashkentNow } from '../../shared/validation.js';

// Kalendar: Toshkent vaqti, dushanbadan boshlanadi, dam olish kunlari va o'tgan kunlar yopiq.
export default function DatePicker({ id, labelId, value, onChange, t }) {
  const [open, setOpen] = useState(false);
  const today = tashkentNow().date;
  const maxDate = addDays(today, BOOKING_WINDOW_DAYS);
  const [month, setMonth] = useState(() => (value || today).slice(0, 7));
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    requestAnimationFrame(() => popoverRef.current?.querySelector('button[aria-pressed="true"], button:not([disabled])')?.focus());
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const [year, mon] = month.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, mon - 1, 1)).getUTCDay() + 6) % 7;
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const iso = (day) => `${month}-${String(day).padStart(2, '0')}`;
  const shift = (n) => setMonth(new Date(Date.UTC(year, mon - 1 + n, 1)).toISOString().slice(0, 7));
  const monthName = t.appointment.months[mon - 1];

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      close();
    }
  };

  return (
    <div className="relative" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between rounded-lg border bg-stone-50 px-4 py-3 text-left text-stone-900 transition hover:border-brand ${
          open ? 'border-brand ring-2 ring-brand/20' : 'border-stone-300'
        }`}
      >
        <span className={value ? 'font-medium' : 'text-stone-600'}>
          {value ? value.split('-').reverse().join('.') : t.appointment.dateLabel}
        </span>
        <CalendarDays className="h-5 w-5 text-brand" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            ref={popoverRef}
            role="dialog"
            aria-label={t.appointment.dateLabel}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => shift(-1)}
                disabled={month <= today.slice(0, 7)}
                aria-label={t.ui.prevMonth}
                className="rounded-full p-2 text-stone-600 transition-colors hover:bg-stone-100 disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="text-base font-bold text-stone-800" aria-live="polite">
                {monthName} {year}
              </div>
              <button
                type="button"
                onClick={() => shift(1)}
                disabled={month >= maxDate.slice(0, 7)}
                aria-label={t.ui.nextMonth}
                className="rounded-full p-2 text-stone-600 transition-colors hover:bg-stone-100 disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mb-2 grid grid-cols-7 gap-1" aria-hidden="true">
              {t.appointment.weekdays.map((d) => (
                <div key={d} className="py-1 text-center text-xs font-bold text-stone-600">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-9 w-9" />;
                const date = iso(day);
                const bookable = isBookableDate(date);
                const selected = value === date;
                const isToday = date === today;
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={!bookable}
                    aria-pressed={selected}
                    aria-label={`${day} ${monthName} ${year}`}
                    onClick={() => {
                      onChange(date);
                      close();
                    }}
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition-all ${
                      !bookable
                        ? 'cursor-not-allowed text-stone-300'
                        : selected
                          ? 'scale-105 bg-brand font-bold text-white shadow-md'
                          : isToday
                            ? 'border border-brand font-bold text-brand-dark hover:bg-brand/10'
                            : 'font-medium text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
