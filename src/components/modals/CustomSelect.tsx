import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { m, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export interface CustomSelectProps {
  id: string;
  name: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  theme?: 'light' | 'dark';
  onChange: (name: string, value: string) => void;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  openUpward: boolean;
}

export const CustomSelect = forwardRef<HTMLButtonElement, CustomSelectProps>(
  function CustomSelect(
    {
      id,
      name,
      value,
      options,
      placeholder = 'Selecione',
      disabled = false,
      error,
      theme = 'light',
      onChange,
    },
    ref,
  ) {
    const isDark = theme === 'dark';
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const [coords, setCoords] = useState<MenuCoords | null>(null);

    const internalBtnRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => internalBtnRef.current as HTMLButtonElement);

  const updatePosition = useCallback(() => {
    const btn = internalBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const viewportH = window.visualViewport?.height ?? window.innerHeight;
    const viewportW = window.innerWidth;
    const gap = 8;
    const margin = 12;
    const safeWidth = Math.min(rect.width, viewportW - margin * 2);
    const safeLeft = Math.max(margin, Math.min(rect.left, viewportW - safeWidth - margin));
    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const desiredHeight = Math.min(280, options.length * 42 + 16);
    const openUpward = spaceBelow < desiredHeight && spaceAbove > spaceBelow;

    if (openUpward) {
      setCoords({
        bottom: viewportH - rect.top + gap,
        left: safeLeft,
        width: safeWidth,
        maxHeight: Math.max(140, Math.min(280, spaceAbove - gap)),
        openUpward: true,
      });
    } else {
      setCoords({
        top: rect.bottom + gap,
        left: safeLeft,
        width: safeWidth,
        maxHeight: Math.max(140, Math.min(280, spaceBelow - gap)),
        openUpward: false,
      });
    }
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const onScrollOrResize = () => updatePosition();
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !internalBtnRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        internalBtnRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onDocKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onDocKeyDown, true);
    };
  }, [open]);

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const selectedIdx = options.indexOf(value);
        setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
      }
      return next;
    });
  };

  const handleSelectOption = (optionValue: string) => {
    onChange(name, optionValue);
    setOpen(false);
    internalBtnRef.current?.focus();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        const selectedIdx = options.indexOf(value);
        setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        const selectedIdx = options.indexOf(value);
        setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : options.length - 1);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter') {
      if (open && highlightedIndex >= 0 && options[highlightedIndex]) {
        e.preventDefault();
        e.stopPropagation();
        handleSelectOption(options[highlightedIndex]);
      } else if (!open && !value) {
        e.preventDefault();
        e.stopPropagation();
        handleToggle();
      } else if (!open && value) {
        // Prevent native button click (which would reopen the dropdown) and let Enter bubble to submit the step
        e.preventDefault();
      }
    } else if (e.key === ' ') {
      if (open && highlightedIndex >= 0 && options[highlightedIndex]) {
        e.preventDefault();
        e.stopPropagation();
        handleSelectOption(options[highlightedIndex]);
      } else {
        e.preventDefault();
        handleToggle();
      }
    } else if (e.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  const triggerClass = `w-full flex items-center justify-between gap-3 text-left bg-transparent border-0 border-b-2 px-0 py-3 text-base sm:text-[17px] font-normal outline-none rounded-none transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
    error
      ? 'border-red-400 focus:border-red-500'
      : open
        ? 'border-primary-500'
        : isDark
          ? 'border-white/20 hover:border-white/40 focus:border-primary-500'
          : 'border-slate-200 hover:border-slate-300 focus:border-primary-500'
  }`;

  return (
    <>
      <button
        ref={internalBtnRef}
        id={id}
        name={name}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        className={triggerClass}
      >
        <span
          className={`truncate ${
            value
              ? isDark
                ? 'text-white'
                : 'text-[#07111F]'
              : isDark
                ? 'text-slate-500'
                : 'text-slate-300'
          }`}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-primary-500' : isDark ? 'text-slate-400' : 'text-slate-400'
          }`}
        />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <m.div
                ref={menuRef}
                role="listbox"
                aria-labelledby={id}
                initial={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  bottom: coords.bottom,
                  left: coords.left,
                  width: coords.width,
                  maxHeight: coords.maxHeight,
                }}
                className={`z-[10050] overflow-y-auto rounded-2xl border p-1.5 ${
                  isDark
                    ? 'border-white/15 bg-[#0e1523] shadow-[0_24px_60px_rgba(0,0,0,0.65)]'
                    : 'border-slate-200/90 bg-white shadow-[0_20px_50px_rgba(7,11,17,0.16)]'
                }`}
              >
                {options.map((opt, idx) => {
                  const isSelected = value === opt;
                  const isHighlighted = highlightedIndex === idx;

                  return (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onMouseLeave={() => setHighlightedIndex(-1)}
                      onClick={() => handleSelectOption(opt)}
                      className={`group w-full text-left px-3.5 py-3 sm:py-2.5 rounded-xl text-[14px] sm:text-[14.5px] transition-colors duration-150 flex items-center justify-between gap-2.5 cursor-pointer ${
                        isHighlighted
                          ? 'bg-primary-500 text-white font-medium'
                          : isSelected
                            ? isDark
                              ? 'bg-primary-500/20 text-primary-300 font-semibold'
                              : 'bg-primary-50 text-primary-700 font-semibold'
                            : isDark
                              ? 'text-slate-200 hover:bg-primary-500 hover:text-white'
                              : 'text-slate-700 hover:bg-primary-500 hover:text-white'
                      }`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {isSelected && (
                        <Check
                          size={15}
                          strokeWidth={2.5}
                          className={`shrink-0 ${
                            isHighlighted
                              ? 'text-white'
                              : isDark
                                ? 'text-primary-400 group-hover:text-white'
                                : 'text-primary-600 group-hover:text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
});
