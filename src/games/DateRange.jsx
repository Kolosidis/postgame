import { useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import DatePicker from 'react-datepicker';
import { dayOf, daysOf, monthName, noon, PERIODS } from '../lib/periods.js';

const text = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Without room below, the calendar opens above its button, but never past the top of the page, where nobody can scroll.
const staysBelow = {
  name: 'staysBelow',
  fn: ({ y, placement, rects, elements }) =>
    placement.startsWith('top') &&
    elements.reference.getBoundingClientRect().top + window.scrollY < rects.floating.height
      ? { y: rects.reference.y + rects.reference.height }
      : { y },
};

// Which days the game list shows: a period with a name, or the days between two dates, all behind one button.
// `min` is the first day there can be games. `onChange` gets the period, and for 'dates' also { from, to }.
export default function DateRange({ period, dates, min, onChange }) {
  const picker = useRef(null);
  const half = useRef(null); // the first day, while the last one is still to be chosen
  const [, redraw] = useState(null);
  const [from, to] = daysOf(period, dates).map(noon);
  const start = half.current ?? from;
  const end = half.current ? null : to;
  const label = half.current
    ? `${text(start)} – …`
    : (PERIODS[period] ?? (dates.from === dates.to ? text(from) : `${text(from)} – ${text(to)}`));

  function pick([first, last]) {
    half.current = last ? null : first;
    redraw(half.current); // the days may be the period already chosen
    if (last) onChange('dates', { from: dayOf(first), to: dayOf(last) });
  }
  return (
    <div>
      <DatePicker
        ref={picker}
        selectsRange
        startDate={start}
        endDate={end}
        openToDate={end ?? start}
        minDate={noon(min)}
        onChange={pick}
        onCalendarClose={() => half.current && pick([half.current, half.current])} // that one day
        calendarStartDay={1}
        showPopperArrow={false}
        popperPlacement="bottom-start"
        popperModifiers={[staysBelow]}
        customInput={<Opener label={label} />}
        renderCustomHeader={Header}
      >
        {Object.entries(PERIODS).map(([k, name]) => (
          <button
            key={k}
            type="button"
            aria-pressed={!half.current && period === k}
            onClick={() => {
              half.current = null;
              redraw(null); // the period may be the one already chosen
              onChange(k);
              picker.current.setOpen(false);
            }}
          >
            {name}
          </button>
        ))}
      </DatePicker>
    </div>
  );
}

const Opener = ({ ref, label, onClick, onKeyDown }) => (
  <button
    type="button"
    ref={ref}
    onClick={onClick}
    onKeyDown={onKeyDown}
    aria-haspopup="dialog"
    aria-label={`Period: ${label}`}
  >
    <CalendarDays size="1.1em" /> {label}
  </button>
);

function Header({ date, decreaseYear, decreaseMonth, increaseMonth, increaseYear, ...is }) {
  return (
    <div className="calhead">
      <button type="button" aria-label="Previous year" onClick={decreaseYear} disabled={is.prevYearButtonDisabled}>
        <ChevronsLeft />
      </button>
      <button type="button" aria-label="Previous month" onClick={decreaseMonth} disabled={is.prevMonthButtonDisabled}>
        <ChevronLeft />
      </button>
      <strong aria-live="polite">{monthName(date)}</strong>
      <button type="button" aria-label="Next month" onClick={increaseMonth}>
        <ChevronRight />
      </button>
      <button type="button" aria-label="Next year" onClick={increaseYear}>
        <ChevronsRight />
      </button>
    </div>
  );
}
