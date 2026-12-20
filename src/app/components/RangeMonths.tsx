import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useLayoutEffect, useRef, useCallback,useEffect,
  type ReactNode, type CSSProperties, type MouseEvent, type ChangeEvent,
  type KeyboardEvent, type FC,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MonthRange {
  from: Date | null;
  to:   Date | null;
}

type SlideDir = "left" | "right" | null;

interface Transition {
  id:       number;
  snapshot: ReactNode;
  dir:      SlideDir;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS_SHORT: string[] = [
  "Jan","Fév","Mar","Avr","Mai","Jun",
  "Jul","Aoû","Sep","Oct","Nov","Déc",
];

const MONTHS_FULL: string[] = [
  "Janvier","Février","Mars","Avril","Mai","Juin",
  "Juillet","Août","Septembre","Octobre","Novembre","Décembre",
];

const YEAR_RANGE = 30 as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Normalise a Date to the first day of its month. */
const toMonth = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), 1);

const sameMonth = (a: Date | null | undefined, b: Date | null | undefined): boolean =>
  !!(
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth()    === b.getMonth()
  );

const beforeMonth = (a: Date, b: Date): boolean => toMonth(a) < toMonth(b);

/** Ensure from ≤ to. */
const normRange = (f: Date | null, t: Date | null): MonthRange =>
  !f || !t
    ? { from: f, to: t }
    : beforeMonth(f, t)
    ? { from: f, to: t }
    : { from: t, to: f };

const capitalize = (s: string): string =>
  s.charAt(0).toUpperCase() + s.slice(1);

const fmtMonth = (d: Date | null | undefined): string | undefined =>
  d
    ? capitalize(d.toLocaleDateString("fr-FR", { month: "short", year: "numeric" }))
    : undefined;

/** Number of months spanned by [from, to], inclusive. */
const monthDiff = (from: Date, to: Date): number =>
  (to.getFullYear() - from.getFullYear()) * 12 +
  (to.getMonth()    - from.getMonth())    + 1;

// ─── YearPicker ───────────────────────────────────────────────────────────────

interface YearPickerProps {
  year:     number;
  onChange: (year: number) => void;
}

const YearPicker: FC<YearPickerProps> = ({ year, onChange }) => {
  const [open,  setOpen]  = useState<boolean>(false);
  const [input, setInput] = useState<string>(String(year));

  const listRef  = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef  = useRef<HTMLDivElement>(null);

  useEffect(() => { setInput(String(year)); }, [year]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current
      .querySelector<HTMLElement>("[data-active='true']")
      ?.scrollIntoView({ block: "center" });
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: globalThis.MouseEvent): void => {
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
    const v: string = e.target.value.replace(/\D/g, "").slice(0, 4);
    setInput(v);
    const n = Number(v);
    if (v.length === 4 && n >= 1900 && n <= 2100) onChange(n);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter")  commit(Number(input));
    if (e.key === "Escape") { setOpen(false); setInput(String(year)); }
  };

  return (
    <div ref={wrapRef} className="relative flex items-center justify-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Choisir l'année"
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
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 z-50 flex flex-col"
          style={{
            width:        "172px",
            background:   "#fff",
            border:       "1px solid #e2e8f0",
            borderRadius: "14px",
            boxShadow:    "0 8px 32px rgba(15,23,42,.12), 0 2px 8px rgba(15,23,42,.06)",
            overflow:     "hidden",
            animation:    "yearDropIn 0.18s cubic-bezier(.22,1,.36,1)",
          }}
        >
          {/* Search input */}
          <div className="px-3 pt-3 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <svg
                className="w-3.5 h-3.5 text-slate-400 shrink-0"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="2" y="2" width="12" height="12" rx="2" />
                <path d="M5 2v2M11 2v2M2 7h12" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                placeholder="Année"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                maxLength={4}
                className="w-full bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 outline-none"
                style={{ caretColor: "#2563eb" }}
              />
              {input && input !== String(year) && (
                <button
                  type="button"
                  onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
                    e.preventDefault();
                    commit(Number(input));
                  }}
                  className="text-xs text-blue-600 font-semibold hover:text-blue-800 shrink-0"
                >
                  Aller
                </button>
              )}
            </div>
          </div>

          {/* Year list */}
          <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: "180px" }}>
            {years.map((y) => (
              <button
                type="button"
                key={y}
                data-active={y === year}
                onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
                  e.preventDefault();
                  commit(y);
                }}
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
};

// ─── Toggle ───────────────────────────────────────────────────────────────────

interface ToggleProps {
  checked:   boolean;
  onChange:  () => void;
  disabled?: boolean;
}

const Toggle: FC<ToggleProps> = ({ checked, onChange, disabled = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => !disabled && onChange()}
    className={[
      "flex items-center gap-1.5",
      disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
    ].join(" ")}
  >
    <span
      className={[
        "relative inline-flex w-8 h-4 rounded-full transition-colors duration-200",
        checked ? "bg-blue-600" : "bg-slate-200",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-4" : "translate-x-0.5",
        ].join(" ")}
      />
    </span>
    <span
      className={[
        "text-xs font-medium transition-colors duration-200",
        checked ? "text-blue-600" : disabled ? "text-slate-400" : "text-slate-500",
      ].join(" ")}
    >
      En cours
    </span>
  </button>
);

// ─── MonthCell ────────────────────────────────────────────────────────────────

interface MonthCellProps {
  year:         number;
  monthIdx:     number;
  effFrom:      Date | null;
  effTo:        Date | null;
  isOngoing:    boolean;
  onClick:      (date: Date) => void;
  onCellEnter:  (date: Date) => void;
  minDate?:     Date;
  maxDate?:     Date;
}

const MonthCell: FC<MonthCellProps> = ({
  year, monthIdx, effFrom, effTo, isOngoing,
  onClick, onCellEnter, minDate, maxDate,
}) => {
  const d: Date = new Date(year, monthIdx, 1);
  const { from: rS, to: rE } = normRange(effFrom, effTo);

  const isStart:    boolean = !!rS && sameMonth(d, rS);
  const isEnd:      boolean = !isOngoing && !!rE && sameMonth(d, rE);
  const inRange:    boolean = isOngoing
    ? !!rS && d > toMonth(rS)
    : !!rS && !!rE && d > toMonth(rS) && d < toMonth(rE);
  const isSelected:  boolean = isStart || isEnd;
  const isThisMonth: boolean = sameMonth(d, new Date());
  const disabled:    boolean =
    !!(minDate && d < toMonth(minDate)) ||
    !!(maxDate && d > toMonth(maxDate));
  /** True when from === to: no range band, just a single highlighted circle. */
  const isSingle:    boolean = !!(rS && rE && sameMonth(rS, rE));

  /** Column index within the 4-column grid row. */
  const col:          number  = monthIdx % 4;
  const isFirstInRow: boolean = col === 0;
  const isLastInRow:  boolean = col === 3;

  let bgStyle: CSSProperties = {};
  if (!isSingle) {
    if (isStart && (rE || isOngoing) && !isLastInRow)
      bgStyle = { background: "linear-gradient(to right, transparent 50%, #dbeafe 50%)" };
    else if (isEnd && !isFirstInRow)
      bgStyle = { background: "linear-gradient(to right, #dbeafe 50%, transparent 50%)" };
    else if (inRange)
      bgStyle = { background: "#dbeafe" };
  }

  return (
    <div
      style={{ ...bgStyle, display: "flex", alignItems: "center", justifyContent: "center", padding: "0px" }}
      onMouseEnter={() => !disabled && onCellEnter(d)}
    >
      <button
        type="button"
        onClick={() => !disabled && onClick(d)}
        disabled={disabled}
        aria-label={`${MONTHS_FULL[monthIdx]} ${year}`}
        aria-pressed={isSelected}
        className={[
          "relative flex items-center justify-center rounded-md text-sm select-none outline-none",
          "transition-colors duration-100",
          disabled
            ? "cursor-not-allowed text-slate-300"
            : isSelected
            ? "bg-blue-600 text-white font-semibold shadow-sm cursor-pointer"
            : inRange
            ? "text-blue-800 hover:bg-blue-200 cursor-pointer"
            : "text-slate-700 hover:bg-slate-100 cursor-pointer",
          isThisMonth && !isSelected ? "font-bold" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{ width: "32px", height: "32px" }}
      >
        {MONTHS_SHORT[monthIdx]}
        {isThisMonth && !isSelected && (
          <span className="absolute -bottom-0.75 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
        )}
      </button>
    </div>
  );
};

// ─── YearGrid ─────────────────────────────────────────────────────────────────

interface YearGridProps {
  year:        number;
  effFrom:     Date | null;
  effTo:       Date | null;
  isOngoing:   boolean;
  onClick:     (date: Date) => void;
  onCellEnter: (date: Date) => void;
  minDate?:    Date;
  maxDate?:    Date;
}

const YearGrid: FC<YearGridProps> = ({
  year, effFrom, effTo, isOngoing, onClick, onCellEnter, minDate, maxDate,
}) => (
  <div 
    // style={{ width: "208px" }} 
    className=" w-48" 
  >
    <div className="grid grid-cols-4">
      {Array.from({ length: 12 }, (_, m: number) => (
        <MonthCell
          key={m}
          year={year}
          monthIdx={m}
          effFrom={effFrom}
          effTo={effTo}
          isOngoing={isOngoing}
          onClick={onClick}
          onCellEnter={onCellEnter}
          minDate={minDate}
          maxDate={maxDate}
        />
      ))}
    </div>
  </div>
);

// ─── AnimatedYears ────────────────────────────────────────────────────────────

interface AnimatedYearsProps {
  viewKey:  string;
  slideDir: SlideDir;
  children: ReactNode;
}

/**
 * Animates between year views with a slide effect.
 *
 * Strategy:
 *  - `stableChildrenRef` is updated during the render phase only when `viewKey`
 *    is unchanged — so it always holds the "before" snapshot when navigation fires.
 *  - `useLayoutEffect` runs synchronously before the browser paints, capturing
 *    the old children, then triggering a transition that overlays them.
 *  - CSS `@keyframes` drive both animations with no JS timers.
 */
const AnimatedYears: FC<AnimatedYearsProps> = ({ viewKey, slideDir, children }) => {
  const [transition, setTransition] = useState<Transition | null>(null);

  const stableChildrenRef = useRef<ReactNode>(children);
  const prevViewKeyRef    = useRef<string>(viewKey);
  const idRef             = useRef<number>(0);

  // Update the stable snapshot only when we are NOT navigating.
  if (viewKey === prevViewKeyRef.current) {
    stableChildrenRef.current = children;
  }

  useLayoutEffect(() => {
    if (viewKey === prevViewKeyRef.current) return;
    prevViewKeyRef.current = viewKey;

    const snapshot: ReactNode = stableChildrenRef.current;
    stableChildrenRef.current = children;

    setTransition({ id: ++idRef.current, snapshot, dir: slideDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  const clearTransition = useCallback((id: number): void => {
    setTransition((t) => (t?.id === id ? null : t));
  }, []);

  const enterAnim: string = transition?.dir === "right" ? "rmSlideInRight" : "rmSlideInLeft";
  const exitAnim:  string = transition?.dir === "right" ? "rmSlideOutLeft" : "rmSlideOutRight";

  return (
    <div style={{ overflow: "hidden", position: "relative" }}>
      <div
        key={transition?.id ?? 0}
        style={{
          animation: transition
            ? `${enterAnim} 0.28s cubic-bezier(.4,0,.2,1) both`
            : "none",
        }}
      >
        {children}
      </div>

      {transition && (
        <div
          style={{
            position:      "absolute",
            inset:         0,
            pointerEvents: "none",
            animation:     `${exitAnim} 0.28s cubic-bezier(.4,0,.2,1) both`,
          }}
          onAnimationEnd={() => clearTransition(transition.id)}
        >
          {transition.snapshot}
        </div>
      )}

      <style>{`
        @keyframes rmSlideOutLeft  { from{transform:translateX(0)}     to{transform:translateX(-108%)} }
        @keyframes rmSlideOutRight { from{transform:translateX(0)}     to{transform:translateX(108%)}  }
        @keyframes rmSlideInRight  { from{transform:translateX(108%)}  to{transform:translateX(0)}     }
        @keyframes rmSlideInLeft   { from{transform:translateX(-108%)} to{transform:translateX(0)}     }
      `}</style>
    </div>
  );
};

// ─── RangeMonths ──────────────────────────────────────────────────────────────

export interface RangeMonthsProps {
  /** Controlled value. Omit to let the component manage its own state. */
  value?:    MonthRange;
  onChange?: (range: MonthRange, isOngoing?:boolean) => void;
  minDate?:  Date;
  maxDate?:  Date;
  className?:string
}

export const RangeMonths: FC<RangeMonthsProps> = ({
  value, onChange, minDate, maxDate, className
}) => {
  const today: Date = new Date();

  const [viewYear,  setViewYear]  = useState<number>(today.getFullYear());
  const [internal,  setInternal]  = useState<MonthRange>({ from: null, to: null });
  const [hover,     setHover]     = useState<Date | null>(null);
  const [selecting, setSelecting] = useState<boolean>(false);
  const [isOngoing, setIsOngoing] = useState<boolean>(false);
  const [slideDir,  setSlideDir]  = useState<SlideDir>(null);

  const range: MonthRange = value !== undefined ? value : internal;

  // ── Effective display range (with hover preview while selecting) ──────────
  let effFrom: Date | null;
  let effTo:   Date | null;

  if (selecting && hover && range.from) {
    const s: MonthRange = normRange(range.from, hover);
    effFrom = s.from;
    effTo   = isOngoing ? null : s.to;
  } else {
    effFrom = range.from;
    effTo   = isOngoing ? null : range.to;
  }

  // ── Navigation ───────────────────────────────────────────────────────────
  const navigate = (n: number): void => {
    setSlideDir(n > 0 ? "right" : "left");
    setViewYear((y) => y + n);
  };

  const handleYearChange = (y: number): void => {
    setSlideDir(y > viewYear ? "right" : "left");
    setViewYear(y);
  };

  // ── Click & hover ────────────────────────────────────────────────────────
  const handleClick = (date: Date): void => {
    let next: MonthRange;
    if (!selecting || !range.from) {
      next = { from: date, to: null };
      setSelecting(true);
      if (isOngoing) setIsOngoing(false);
    } else {
      const s: MonthRange = normRange(range.from, date);
      next = { from: s.from, to: s.to };
      setSelecting(false);
      setHover(null);
    }
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const handleCellEnter = (date: Date): void => { setHover(date); };

  // ── Controls ─────────────────────────────────────────────────────────────
  const handleClear = (): void => {
    const empty: MonthRange = { from: null, to: null };
    if (value === undefined) setInternal(empty);
    onChange?.(empty);
    setSelecting(false);
    setHover(null);
    setIsOngoing(false);
  };

  const handleToggle = (): void => {
    if (!isOngoing) {
      const next: MonthRange = { from: range.from, to: null };
      if (value === undefined) setInternal(next);
      onChange?.(next, !isOngoing);
      setSelecting(false);
      setIsOngoing(true);
    } else {
      setIsOngoing(false);
      if (range.from) setSelecting(true);
    }
  };

  const hasAny:  boolean      = !!(range.from || range.to || isOngoing);
  const months:  number | null = range.from && range.to
    ? monthDiff(range.from, range.to)
    : null;

  const hintText: string | null = !range.from
    ? "Cliquez pour choisir le mois de début"
    : selecting
    ? "Cliquez pour choisir le mois de fin"
    : null;

  return (
    <div
      className={`w-52 flex flex-col gap-2 bg-white rounded-2xl border border-slate-200 overflow-hidden ${className}`}
      style={{ boxShadow: "0 4px 24px rgba(15,23,42,.08)" }}
    >
      {/* ── Header: year navigation ── */}
      <div className="flex items-center gap-3 p-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Année précédente"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 text-lg leading-none"
        >
          <ChevronLeft size={22} strokeWidth={2} />
        </button>

        <div className="flex flex-1 justify-center">
          <YearPicker year={viewYear} onChange={handleYearChange} />
        </div>

        <button
          type="button"
          onClick={() => navigate(1)}
          aria-label="Année suivante"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 text-lg leading-none"
        >
          <ChevronRight size={22} strokeWidth={2} />
        </button>
      </div>

      <div className="h-px bg-slate-100 mx-5" />

      {/* ── Animated year grid ── */}
      <AnimatedYears viewKey={String(viewYear)} slideDir={slideDir}>
        <div
          className=" flex justify-center"
          onMouseLeave={() => setHover(null)}
        >
          <YearGrid
            year={viewYear}
            effFrom={effFrom}
            effTo={effTo}
            isOngoing={isOngoing}
            onClick={handleClick}
            onCellEnter={handleCellEnter}
            minDate={minDate}
            maxDate={maxDate}
          />
        </div>
      </AnimatedYears>

      {/* ── Instruction hint ── */}
      <div className=" minh-5">
        <p className="text-center text-xs text-slate-400">{hintText}</p>
      </div>

      {/* ── Footer ── */}
      <div className="border-t border-slate-100 bg-slate-50 p-3 flex flex-col items-center gap-3">
        <div className="flex flex-col items-center gap-2 text-sm">
          {/* <div className=" flex flex-row justify-center items-center gap-2" >
            <span
              className={[
                "px-2 py-0.5 rounded-md shrink-0 transition-colors",
                range.from ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-400",
              ].join(" ")}
            >
              {fmtMonth(range.from) ?? "Début"}
            </span>

            <span className="text-slate-300 text-xs shrink-0">→</span>

            {isOngoing ? (
              <span className="flex items-center gap-1 px-1 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium shrink-0">
                <span className="text-base leading-none">∞</span>
                <span>En cours</span>
              </span>
            ) : (
              <span
                className={[
                  "px-1 py-0.5 rounded-md shrink-0 transition-colors",
                  range.to ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-400",
                ].join(" ")}
              >
                {fmtMonth(range.to) ?? "Fin"}
              </span>
            )}
          </div>           */}

          {months !== null && (
            <span className="text-xs text-slate-500 shrink-0">
              · {months} mois
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Toggle
            checked={isOngoing}
            onChange={handleToggle}
            disabled={!range.from && !isOngoing}
          />
          {hasAny && (
            <>
              <span className="text-slate-200 select-none">|</span>
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-slate-400 hover:text-slate-700 transition-colors font-medium"
              >
                Effacer
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

