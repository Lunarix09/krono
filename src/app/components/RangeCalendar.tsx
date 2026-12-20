import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  type ReactNode,
  type ChangeEvent,
  type KeyboardEvent,
  type CSSProperties,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

type SlideDir = "left" | "right" | null;

interface Transition {
  id: number;
  snapshot: ReactNode;
  dir: SlideDir;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WEEKDAYS: string[] = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS: string[] = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const YEAR_RANGE = 30;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const sameDay = (a: Date | null | undefined, b: Date | null | undefined): boolean =>
  !!(a && b && toDay(a).getTime() === toDay(b).getTime());

const before = (a: Date, b: Date): boolean => toDay(a) < toDay(b);

const norm = (f: Date | null, t: Date | null): DateRange =>
  !f || !t ? { from: f, to: t } : before(f, t) ? { from: f, to: t } : { from: t, to: f };

const shiftMonth = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth() + n, 1);

const fmtDate = (d: Date | null | undefined): string | undefined =>
  d?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function buildGrid(year: number, month: number): (Date | null)[] {
  const fd  = new Date(year, month, 1).getDay();
  const dim = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < fd; i++)   cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7)        cells.push(null);
  return cells;
}

// ─── YearPicker ───────────────────────────────────────────────────────────────

interface YearPickerProps {
  year: number;
  onChange: (y: number) => void;
}

function YearPicker({ year, onChange }: YearPickerProps) {
  const [open, setOpen]   = useState<boolean>(false);
  const [input, setInput] = useState<string>(String(year));
  const listRef           = useRef<HTMLDivElement | null>(null);
  const inputRef          = useRef<HTMLInputElement | null>(null);
  const wrapRef           = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setInput(String(year)); }, [year]);

  useEffect(() => {
    if (open && listRef.current) {
      const active = listRef.current.querySelector("[data-active='true']");
      active?.scrollIntoView({ block: "center" });
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInput(String(year));
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, year]);

  const currentYear: number = new Date().getFullYear();
  const years: number[] = Array.from(
    { length: YEAR_RANGE * 2 + 1 },
    (_, i) => currentYear - YEAR_RANGE + i,
  );

  const commit = (y: number): void => {
    if (y >= 1900 && y <= 2100) {
      onChange(y);
      setOpen(false);
      setInput(String(y));
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const v = e.target.value.replace(/\D/g, "").slice(0, 4);
    setInput(v);
    const n = Number(v);
    if (v.length === 4 && n >= 1900 && n <= 2100) onChange(n);
  };

  const handleInputKey = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter")  { commit(Number(input)); }
    if (e.key === "Escape") { setOpen(false); setInput(String(year)); }
  };

  return (
    <div ref={wrapRef} className="relative flex items-center justify-center">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Select year"
        aria-expanded={open}
        className={[
          "flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold transition-all duration-150",
          open
            ? "bg-blue-600 text-white shadow-sm"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200",
        ].join(" ")}
      >
        <span>{year}</span>
        <svg
          className={`w-3 h-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 z-50 flex flex-col"
          style={{
            width: "172px",
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            boxShadow: "0 8px 32px rgba(15,23,42,.12), 0 2px 8px rgba(15,23,42,.06)",
            overflow: "hidden",
            animation: "yearDropIn 0.18s cubic-bezier(.22,1,.36,1)",
          }}
        >
          <div className="px-3 pt-3 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="2" width="12" height="12" rx="2"/>
                <path d="M5 2v2M11 2v2M2 7h12"/>
              </svg>
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                placeholder="Year"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleInputKey}
                maxLength={4}
                className="w-full bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 outline-none"
                style={{ caretColor: "#2563eb" }}
              />
              {input && input !== String(year) && (
                <button
                  onMouseDown={(e) => { e.preventDefault(); commit(Number(input)); }}
                  className="text-xs text-blue-600 font-semibold hover:text-blue-800 shrink-0"
                >Go</button>
              )}
            </div>
          </div>

          <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: "180px" }}>
            {years.map((y) => (
              <button
                key={y}
                data-active={y === year}
                onMouseDown={(e) => { e.preventDefault(); commit(y); }}
                className={[
                  "w-full text-left px-4 py-1.5 text-sm transition-colors duration-75",
                  y === year
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-slate-700 hover:bg-slate-50",
                ].join(" ")}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes yearDropIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }
      `}</style>
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

function Toggle({ checked, onChange, disabled = false }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange()}
      className={[
        "flex items-center gap-1.5",
        disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
      ].join(" ")}
    >
      <span className={[
        "relative inline-flex w-8 h-4 rounded-full transition-colors duration-200",
        checked ? "bg-blue-600" : "bg-slate-200",
      ].join(" ")}>
        <span className={[
          "absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-4" : "translate-x-0.5",
        ].join(" ")} />
      </span>
      <span className={[
        "text-xs font-medium transition-colors duration-200",
        checked ? "text-blue-600" : disabled ? "text-slate-400" : "text-slate-500",
      ].join(" ")}>
        En cours
      </span>
    </button>
  );
}

// ─── DayCell ──────────────────────────────────────────────────────────────────

interface DayCellProps {
  date: Date | null;
  effFrom: Date | null;
  effTo: Date | null;
  isOngoing: boolean;
  onClick: (d: Date) => void;
  onCellEnter: (d: Date) => void;
  onDragStart: (anchor: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  isDraggable: boolean;
  isDragging: boolean;
}

function DayCell({
  date, effFrom, effTo, isOngoing,
  onClick, onCellEnter, onDragStart,
  minDate, maxDate,
  isDraggable, isDragging,
}: DayCellProps) {
  if (!date) return <div className="h-9" />;

  const TODAY   = toDay(new Date());
  const d       = toDay(date);
  const { from: rS, to: rE } = norm(effFrom, effTo);

  const isStart    = !!rS && sameDay(d, rS);
  const isEnd      = !isOngoing && !!rE && sameDay(d, rE);
  const inRange    = isOngoing
    ? !!rS && d > toDay(rS)
    : !!rS && !!rE && d > toDay(rS) && d < toDay(rE);
  const isSelected = isStart || isEnd;
  const isToday    = sameDay(d, TODAY);
  const disabled   = !!(minDate && d < toDay(minDate)) || !!(maxDate && d > toDay(maxDate));

  const canDrag: boolean = isDraggable && (isStart || isEnd) && !isOngoing && !disabled;

  let cellBg: CSSProperties = {};
  if      (isStart && (rE || isOngoing)) cellBg = { background: "linear-gradient(to right, transparent 50%, #dbeafe 50%)" };
  else if (isEnd)                         cellBg = { background: "linear-gradient(to right, #dbeafe 50%, transparent 50%)" };
  else if (inRange)                       cellBg = { background: "#dbeafe" };

  const cursor: string =
    disabled    ? "cursor-not-allowed"
    : isDragging ? "cursor-grabbing"
    : canDrag    ? "cursor-grab"
    :              "cursor-pointer";

  return (
    <div
      className="h-9 flex items-center justify-center"
      style={cellBg}
      onMouseEnter={() => !disabled && onCellEnter(date)}
    >
      <button
        onClick={() => !disabled && !isDragging && onClick(date)}
        onMouseDown={(e) => {
          if (canDrag) {
            e.preventDefault();
            onDragStart(isStart ? (rE as Date) : (rS as Date));
          }
        }}
        disabled={disabled}
        title={canDrag ? "Drag to adjust" : undefined}
        aria-label={date.toLocaleDateString()}
        aria-pressed={isSelected}
        className={[
          "relative w-8 h-8 flex items-center justify-center rounded-full text-sm select-none outline-none",
          "transition-colors duration-100",
          cursor,
          isSelected
            ? "bg-blue-600 text-white font-semibold shadow-sm"
            : disabled
            ? "text-slate-300"
            : inRange
            ? "text-blue-800 hover:bg-blue-200"
            : "text-slate-700 hover:bg-slate-100",
          isToday && !isSelected ? "font-bold" : "",
          canDrag && !isDragging ? "ring-2 ring-blue-300 ring-offset-1" : "",
        ].filter(Boolean).join(" ")}
      >
        {date.getDate()}
        {isToday && !isSelected && (
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
        )}
      </button>
    </div>
  );
}

// ─── MonthGrid ────────────────────────────────────────────────────────────────

interface MonthGridProps {
  year: number;
  month: number;
  effFrom: Date | null;
  effTo: Date | null;
  isOngoing: boolean;
  onClick: (d: Date) => void;
  onCellEnter: (d: Date) => void;
  onDragStart: (anchor: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  isDraggable: boolean;
  isDragging: boolean;
}

function MonthGrid({ year, month, ...cellProps }: MonthGridProps) {
  return (
    <div style={{ width: "224px" }}>
      <p className="text-center text-xs font-semibold text-slate-500 tracking-widest uppercase mb-2 select-none">
        {MONTHS[month]}
      </p>
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="h-8 flex items-center justify-center text-xs font-medium text-slate-400">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {buildGrid(year, month).map((date, i) => (
          <DayCell
            key={date ? `${year}-${month}-${date.getDate()}` : `e${i}`}
            date={date}
            {...cellProps}
          />
        ))}
      </div>
    </div>
  );
}

// ─── AnimatedMonths ───────────────────────────────────────────────────────────

interface AnimatedMonthsProps {
  viewKey: string;
  slideDir: SlideDir;
  children: ReactNode;
}

function AnimatedMonths({ viewKey, slideDir, children }: AnimatedMonthsProps) {
  const [transition, setTransition] = useState<Transition | null>(null);

  const stableChildrenRef = useRef<ReactNode>(children);
  const prevViewKeyRef    = useRef<string>(viewKey);
  const idRef             = useRef<number>(0);

  if (viewKey === prevViewKeyRef.current) {
    stableChildrenRef.current = children;
  }

  useLayoutEffect(() => {
    if (viewKey === prevViewKeyRef.current) return;
    prevViewKeyRef.current = viewKey;

    const snapshot = stableChildrenRef.current;
    stableChildrenRef.current = children;

    setTransition({ id: ++idRef.current, snapshot, dir: slideDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  const clearTransition = useCallback((id: number): void => {
    setTransition((t) => (t?.id === id ? null : t));
  }, []);

  const enterAnim: string = transition?.dir === "right" ? "calSlideInRight" : "calSlideInLeft";
  const exitAnim: string  = transition?.dir === "right" ? "calSlideOutLeft" : "calSlideOutRight";

  return (
    <div style={{ overflow: "hidden", position: "relative" }}>
      <div
        key={transition?.id ?? 0}
        style={{
          animation: transition
            ? `${enterAnim} 0.3s cubic-bezier(.4,0,.2,1) both`
            : "none",
        }}
      >
        {children}
      </div>

      {transition && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            animation: `${exitAnim} 0.3s cubic-bezier(.4,0,.2,1) both`,
            pointerEvents: "none",
          }}
          onAnimationEnd={() => clearTransition(transition.id)}
        >
          {transition.snapshot}
        </div>
      )}

      <style>{`
        @keyframes calSlideOutLeft  { from{transform:translateX(0)}     to{transform:translateX(-105%)} }
        @keyframes calSlideOutRight { from{transform:translateX(0)}     to{transform:translateX(105%)}  }
        @keyframes calSlideInRight  { from{transform:translateX(105%)}  to{transform:translateX(0)}     }
        @keyframes calSlideInLeft   { from{transform:translateX(-105%)} to{transform:translateX(0)}     }
      `}</style>
    </div>
  );
}

// ─── RangeCalendar ────────────────────────────────────────────────────────────

export interface RangeCalendarProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
}

interface StableRef {
  dragAnchor: Date | null;
  hover: Date | null;
  value: DateRange | undefined;
  onChange: ((range: DateRange) => void) | undefined;
}

export function RangeCalendar({ value, onChange, minDate, maxDate }: RangeCalendarProps) {
  const today = new Date();
  const [view,       setView]       = useState<Date>(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [internal,   setInternal]   = useState<DateRange>({ from: null, to: null });
  const [hover,      setHover]      = useState<Date | null>(null);
  const [selecting,  setSelecting]  = useState<boolean>(false);
  const [dragAnchor, setDragAnchor] = useState<Date | null>(null);
  const [isOngoing,  setIsOngoing]  = useState<boolean>(false);
  const [slideDir,   setSlideDir]   = useState<SlideDir>(null);

  const range:           DateRange = value !== undefined ? value : internal;
  const isRangeComplete: boolean   = !!(range.from && range.to);
  const isDragging:      boolean   = !!dragAnchor;
  const month2:          Date      = shiftMonth(view, 1);

  const stableRef = useRef<StableRef>({ dragAnchor, hover, value, onChange });
  stableRef.current = { dragAnchor, hover, value, onChange };

  // ── Effective display range ──────────────────────────────────────────────
  let effFrom: Date | null;
  let effTo:   Date | null;

  if (isDragging && hover) {
    const d = norm(dragAnchor, hover);
    effFrom = d.from; effTo = isOngoing ? null : d.to;
  } else if (selecting && hover && range.from) {
    const s = norm(range.from, hover);
    effFrom = s.from; effTo = isOngoing ? null : s.to;
  } else {
    effFrom = range.from;
    effTo   = isOngoing ? null : range.to;
  }

  // ── Global mouseup ───────────────────────────────────────────────────────
  useEffect(() => {
    const onUp = (): void => {
      const { dragAnchor: anchor, hover: hv, value: val, onChange: cb } = stableRef.current;
      if (!anchor) return;
      if (hv) {
        const d    = norm(anchor, hv);
        const next: DateRange = { from: d.from, to: d.to };
        if (val === undefined) setInternal(next);
        cb?.(next);
      }
      setDragAnchor(null);
    };
    window.addEventListener("mouseup", onUp);
    return () => window.removeEventListener("mouseup", onUp);
  }, []);

  // ── Navigation ───────────────────────────────────────────────────────────
  const navigate = (n: number): void => {
    setSlideDir(n > 0 ? "right" : "left");
    setView((v) => shiftMonth(v, n));
  };

  const handleYearChange = (y: number): void => {
    const next = new Date(y, view.getMonth(), 1);
    setSlideDir(next > view ? "right" : "left");
    setView(next);
  };

  // ── Click ────────────────────────────────────────────────────────────────
  const handleClick = (date: Date): void => {
    if (isDragging) return;
    let next: DateRange;
    if (!selecting || !range.from) {
      next = { from: date, to: null };
      setSelecting(true);
      if (isOngoing) setIsOngoing(false);
    } else {
      const s = norm(range.from, date);
      next    = { from: s.from, to: s.to };
      setSelecting(false);
      setHover(null);
    }
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const handleCellEnter = (date: Date): void => { if (date) setHover(date); };

  const handleDragStart = (anchor: Date): void => {
    setDragAnchor(anchor);
    setSelecting(false);
  };

  const handleClear = (): void => {
    const empty: DateRange = { from: null, to: null };
    if (value === undefined) setInternal(empty);
    onChange?.(empty);
    setSelecting(false);
    setHover(null);
    setDragAnchor(null);
    setIsOngoing(false);
  };

  const handleToggle = (): void => {
    if (!isOngoing) {
      const next: DateRange = { from: range.from, to: null };
      if (value === undefined) setInternal(next);
      onChange?.(next);
      setSelecting(false);
      setIsOngoing(true);
    } else {
      setIsOngoing(false);
      if (range.from) setSelecting(true);
    }
  };

  const cellProps: Omit<MonthGridProps, "year" | "month"> = {
    effFrom, effTo, isOngoing,
    onClick:      handleClick,
    onCellEnter:  handleCellEnter,
    onDragStart:  handleDragStart,
    minDate, maxDate,
    isDraggable: isRangeComplete && !selecting,
    isDragging,
  };

  const hasAny: boolean  = !!(range.from || range.to || isOngoing);
  const viewKey: string  = `${view.getFullYear()}-${view.getMonth()}`;

  return (
    <div
      className="inline-flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden"
      style={{
        boxShadow: "0 4px 24px rgba(15,23,42,.08)",
        ...(isDragging ? { cursor: "grabbing", userSelect: "none" } : {}),
      }}
    >
      {/* ── Year picker + Navigation ── */}
      <div className="flex items-center gap-3 px-5 pt-4 pb-2">
        <button
          onClick={() => navigate(-2)}
          aria-label="Previous month"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 text-lg leading-none"
        >‹</button>

        <div className="flex flex-1 justify-center">
          <YearPicker year={view.getFullYear()} onChange={handleYearChange} />
        </div>

        <button
          onClick={() => navigate(2)}
          aria-label="Next month"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 text-lg leading-none"
        >›</button>
      </div>

      <div className="h-px bg-slate-100 mx-5" />

      {/* ── Animated month grids ── */}
      <AnimatedMonths viewKey={viewKey} slideDir={slideDir}>
        <div
          className="flex items-start gap-5 px-5 py-4"
          onMouseLeave={() => { if (!isDragging) setHover(null); }}
        >
          <MonthGrid year={view.getFullYear()} month={view.getMonth()} {...cellProps} />

          <div className="w-px bg-slate-100 self-stretch my-6" />

          <div className="relative">
            <MonthGrid year={month2.getFullYear()} month={month2.getMonth()} {...cellProps} />
            {isOngoing && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: "linear-gradient(to right, transparent 55%, white 100%)" }}
              />
            )}
          </div>
        </div>
      </AnimatedMonths>

      {/* ── Footer ── */}
      <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 flex items-center gap-3">
        <div className="flex flex-1 items-center gap-2 text-sm min-w-0">
          <span className={[
            "px-2 py-0.5 rounded-md shrink-0 transition-colors",
            range.from ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-400",
          ].join(" ")}>
            {fmtDate(range.from) ?? "Start date"}
          </span>

          <span className="text-slate-300 text-xs shrink-0">→</span>

          {isOngoing ? (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium shrink-0">
              <span className="text-base leading-none">∞</span>
              <span>En cours</span>
            </span>
          ) : (
            <span className={[
              "px-2 py-0.5 rounded-md shrink-0 transition-colors",
              range.to ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-400",
            ].join(" ")}>
              {fmtDate(range.to) ?? "End date"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Toggle
            checked={isOngoing}
            onChange={handleToggle}
            disabled={(!range.from && !isOngoing) || isDragging}
          />
          {hasAny && (
            <>
              <span className="text-slate-200 select-none">|</span>
              <button
                onClick={handleClear}
                className="text-xs text-slate-400 hover:text-slate-700 transition-colors font-medium"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [range, setRange] = useState<DateRange>(() => {
    const y = new Date().getFullYear();
    const m = new Date().getMonth();
    return { from: new Date(y, m, 10), to: new Date(y, m, 24) };
  });

  const nights: number | null =
    range.from && range.to
      ? Math.round(Math.abs(range.to.getTime() - range.from.getTime()) / 86_400_000)
      : null;

  const hint: string =
    !range.from ? "Click a date to start"
    : !range.to  ? "Click an end date — or toggle « En cours »"
    : `${nights} day${nights !== 1 ? "s" : ""} — drag the handles to adjust`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-7 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Range Calendar</h1>
        <p className="text-sm text-slate-500 mt-1">{hint}</p>
      </div>
      <RangeCalendar value={range} onChange={setRange} />
    </div>
  );
}
