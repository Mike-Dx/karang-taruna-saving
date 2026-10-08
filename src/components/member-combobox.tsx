"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

type Option = { id: string; full_name: string };

/** Searchable member picker. Submits the selected id via a hidden `name` input. */
export function MemberCombobox({
  id,
  name,
  members,
  defaultValue = "",
}: {
  id: string;
  name: string;
  members: Option[];
  defaultValue?: string;
}) {
  const { t } = useI18n();
  const [value, setValue] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = members.find((m) => m.id === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? members.filter((m) => m.full_name.toLowerCase().includes(q))
      : members;
  }, [members, query]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function choose(m: Option) {
    setValue(m.id);
    setQuery("");
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault(); // don't submit the form
      if (filtered[active]) choose(filtered[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      {/* Hidden proxy keeps native "required" validation on the selection. */}
      <input
        tabIndex={-1}
        aria-hidden
        required
        value={value}
        onChange={() => {}}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
      />
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          autoComplete="off"
          placeholder={
            open
              ? t("form.searchMember")
              : selected
                ? selected.full_name
                : t("form.chooseMember")
          }
          value={open ? query : (selected?.full_name ?? "")}
          onFocus={() => {
            setOpen(true);
            setActive(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-10 w-full rounded-md border border-line bg-surface px-3 pr-9 text-sm text-ink placeholder:text-ink-soft/60 focus:border-pine focus:outline-2 focus:outline-offset-1 focus:outline-pine/30"
        />
        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
        />
      </div>
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-line bg-surface py-1 shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-ink-soft">
              {t("form.noMemberFound")}
            </li>
          ) : (
            filtered.map((m, i) => (
              <li
                key={m.id}
                role="option"
                aria-selected={m.id === value}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(m);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-3 py-2 text-sm ${
                  i === active ? "bg-pine-soft text-pine-dark" : "text-ink"
                } ${m.id === value ? "font-medium" : ""}`}
              >
                {m.full_name}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
