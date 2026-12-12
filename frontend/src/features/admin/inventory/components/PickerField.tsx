import { Children, isValidElement, useEffect, useId, useRef, useState, type ReactNode } from 'react';

const BOX =
  'h-control w-full appearance-none rounded-field border-[0.5px] border-black/17 bg-field-fill py-control-y px-control-x type-input font-bold text-legend-ink/80 shadow-raised outline-none placeholder:font-normal placeholder:text-input-placeholder focus:border-navy disabled:opacity-60';

interface Option {
  value: string;
  label: ReactNode;
}

/** Close an open list on a click outside it or on Escape. */
function useCloseOnOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

/** The one suggestion list both pickers open, so every field's choices look and behave the same. */
function OptionList({
  id,
  options,
  selected,
  onPick,
}: {
  id: string;
  options: readonly Option[];
  selected: string;
  onPick: (value: string) => void;
}) {
  if (options.length === 0) return null;
  return (
    <ul
      id={id}
      role="listbox"
      className="absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-field border-[0.5px] border-black/17 bg-white py-1 shadow-raised"
    >
      {options.map((option) => (
        <li
          key={option.value}
          role="option"
          aria-selected={option.value === selected}
          // mousedown, not click, so the text box keeps focus and its blur does not close the list first.
          onMouseDown={(event) => {
            event.preventDefault();
            onPick(option.value);
          }}
          className={`cursor-pointer px-control-x py-2 type-input text-legend-ink/80 hover:bg-navy/10 ${
            option.value === selected ? 'font-bold' : ''
          }`}
        >
          {option.label}
        </li>
      ))}
    </ul>
  );
}

interface SelectPickerProps {
  value: string;
  onChange: (value: string) => void;
  /** <option> elements; one with value "" is the placeholder shown while nothing is picked. */
  children: ReactNode;
  disabled?: boolean;
}

/** Pick-only box (Category, Unit, Container, Size): click it to open the list of choices. */
export function SelectPicker({ value, onChange, children, disabled }: SelectPickerProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const ref = useCloseOnOutside(open, () => setOpen(false));

  const all: Option[] = Children.toArray(children)
    .filter(isValidElement<{ value?: string | number; children?: ReactNode }>)
    .map((el) => ({ value: String(el.props.value ?? ''), label: el.props.children }));
  const placeholder = all.find((o) => o.value === '')?.label ?? 'Select';
  const options = all.filter((o) => o.value !== '');
  const current = options.find((o) => o.value === value);

  return (
    <span ref={ref} className="relative block">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((prev) => !prev)}
        className={`${BOX} cursor-pointer truncate text-left`}
      >
        {current ? current.label : <span className="font-normal text-input-placeholder">{placeholder}</span>}
      </button>
      {open && (
        <OptionList
          id={listId}
          options={options}
          selected={value}
          onPick={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      )}
    </span>
  );
}

interface ComboPickerProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  onBlur?: () => void;
}

/**
 * Text box with suggestions (Subcategory, Subtype, Brand, Supplier, Bundle name): clicking or typing shows the
 * matching suggestions, and anything else can be typed.
 */
export function ComboPicker({ value, onChange, options, placeholder, onBlur }: ComboPickerProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const ref = useCloseOnOutside(open, () => setOpen(false));

  const query = value.trim().toLowerCase();
  // While the box holds an exact suggestion, show them all so another can be picked.
  const exact = options.some((o) => o.toLowerCase() === query);
  const matches = (query && !exact ? options.filter((o) => o.toLowerCase().includes(query)) : options).map((o) => ({
    value: o,
    label: o,
  }));

  return (
    <span ref={ref} className="relative block">
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => {
          setOpen(false);
          onBlur?.();
        }}
        className={BOX}
      />
      {open && (
        <OptionList
          id={listId}
          options={matches}
          selected={value}
          onPick={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      )}
    </span>
  );
}
