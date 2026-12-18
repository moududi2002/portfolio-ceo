"use client";

import { emptyValues, type Field } from "@portfolio/content";
import { ArrowDown, ArrowUp, FilePdf, Plus, Trash, UploadSimple, X } from "@phosphor-icons/react";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { api, messageOf } from "@/lib/admin-api";

export type Values = Record<string, unknown>;
export type Errors = Record<string, string>;

interface Props {
  fields: readonly Field[];
  values: Values;
  errors: Errors;
  onChange: (values: Values) => void;
  /** Path of these fields inside the document, for matching error messages. */
  prefix?: string;
}

/** Draws a form from field descriptions (packages/content). */
export function Fields({ fields, values, errors, onChange, prefix = "" }: Props) {
  return (
    <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className={field.half ? "" : "sm:col-span-2"}>
          <FieldInput
            field={field}
            value={values[field.name]}
            path={prefix + field.name}
            errors={errors}
            onChange={(value) => onChange({ ...values, [field.name]: value })}
          />
        </div>
      ))}
    </div>
  );
}

interface InputProps {
  field: Field;
  value: unknown;
  path: string;
  errors: Errors;
  onChange: (value: unknown) => void;
}

function FieldInput({ field, value, path, errors, onChange }: InputProps) {
  const id = useId();
  const error = errors[path];
  const text = typeof value === "string" ? value : "";
  const shared = {
    id,
    "data-path": path,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || field.help ? `${id}-note` : undefined,
  } as const;

  if (field.type === "boolean") {
    return (
      <label className="flex min-h-11 items-center gap-3 sm:mt-7">
        <input type="checkbox" data-path={path} checked={value === true} onChange={(event) => onChange(event.target.checked)} className="size-5 accent-tie" />
        <span className="font-semibold">{field.label}</span>
      </label>
    );
  }
  if (field.type === "list") return <ListInput field={field} value={value} path={path} errors={errors} onChange={onChange} />;

  const control = () => {
    switch (field.type) {
      case "textarea":
        return <textarea {...shared} value={text} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className="field field-sizing-content min-h-24 resize-y" />;
      case "number":
        return (
          <input
            {...shared}
            type="number"
            value={typeof value === "number" ? value : ""}
            onChange={(e) => onChange(e.target.value === "" ? null : e.target.valueAsNumber)}
            className="field"
          />
        );
      case "select":
        return (
          <select {...shared} value={text} onChange={(e) => onChange(e.target.value)} className="field h-[2.9rem]">
            {!field.required && <option value="">None</option>}
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      case "tags":
        return <TagsInput id={id} path={path} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />;
      case "image":
      case "file":
        return <UploadInput id={id} path={path} kind={field.type} value={text} onChange={onChange} />;
      default:
        return (
          <input
            {...shared}
            type={field.type === "email" ? "email" : "text"}
            inputMode={field.type === "url" ? "url" : undefined}
            value={text}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="field"
          />
        );
    }
  };

  return (
    <>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {field.label}
        {field.required && <span className="font-normal text-soft"> (required)</span>}
      </label>
      {control()}
      {(error || field.help) && (
        <p id={`${id}-note`} className={`mt-1.5 text-[0.95rem] ${error ? "text-danger" : "text-soft"}`}>
          {error ?? field.help}
        </p>
      )}
    </>
  );
}

function TagsInput({ id, path, value, onChange }: { id: string; path: string; value: string[]; onChange: (value: string[]) => void }) {
  const [draft, setDraft] = useState("");

  function add() {
    const tag = draft.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setDraft("");
  }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="field flex flex-wrap items-center gap-2 focus-within:border-tie">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center rounded-md bg-mist pl-2.5">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((item) => item !== tag))} className="grid size-8 place-items-center text-soft hover:text-danger">
            <X size={14} weight="bold" aria-hidden />
            <span className="sr-only">Remove {tag}</span>
          </button>
        </span>
      ))}
      <input
        id={id}
        data-path={path}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={value.length ? "Add another" : "Type and press Enter"}
        className="min-w-40 flex-1 bg-transparent py-1 outline-none"
      />
    </div>
  );
}

function UploadInput({ id, path, kind, value, onChange }: { id: string; path: string; kind: "image" | "file"; value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setProblem("");
    if (file.size > 10 * 1024 * 1024) {
      setProblem("The file is larger than 10 MB.");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const result = await api<{ url: string; kind: "image" | "pdf" }>("/admin/uploads", { method: "POST", body });
      if ((result.kind === "pdf") !== (kind === "file")) setProblem(kind === "file" ? "Choose a PDF file." : "Choose an image.");
      else onChange(result.url);
    } catch (error) {
      setProblem(messageOf(error));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      {value && kind === "image" && <img src={value} alt="Current photo" className="h-32 w-26 rounded-md object-cover object-top" />}
      {value && kind === "file" && (
        <a href={value} target="_blank" rel="noopener" className="inline-flex items-center gap-2 font-semibold text-tie hover:text-tie-deep">
          <FilePdf size={28} weight="duotone" aria-hidden /> Open current file
        </a>
      )}
      <input
        ref={input}
        id={id}
        data-path={path}
        type="file"
        accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf"}
        onChange={(event) => upload(event.target.files?.[0])}
        className="peer sr-only"
      />
      <label htmlFor={id} className="button button-line cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-tie">
        <UploadSimple weight="bold" aria-hidden />
        {busy ? "Uploading…" : value ? "Replace" : kind === "image" ? "Upload a photo" : "Upload a PDF"}
      </label>
      {value && (
        <button type="button" onClick={() => onChange("")} className="min-h-11 font-semibold text-danger hover:underline">
          Remove
        </button>
      )}
      {problem && (
        <p role="alert" className="w-full text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}

export function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

export function MoveButtons({ index, count, name, onMove }: { index: number; count: number; name: string; onMove: (to: number) => void }) {
  return (
    <span className="flex">
      <button type="button" disabled={index === 0} onClick={() => onMove(index - 1)} className="grid size-10 place-items-center text-soft hover:text-tie disabled:opacity-30">
        <ArrowUp aria-hidden />
        <span className="sr-only">Move {name} up</span>
      </button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index + 1)} className="grid size-10 place-items-center text-soft hover:text-tie disabled:opacity-30">
        <ArrowDown aria-hidden />
        <span className="sr-only">Move {name} down</span>
      </button>
    </span>
  );
}

function ListInput({ field, value, path, errors, onChange }: InputProps) {
  const rows = Array.isArray(value) ? (value as Values[]) : [];
  const all = field.fields ?? [];
  // In a fixed list the first field is the row's identity, so it becomes the row title.
  const fields = field.fixedRows ? all.slice(1) : all;
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{field.label}</legend>
      <ul className="space-y-4">
        {rows.map((row, index) => {
          const name = field.fixedRows ? String(row[all[0]?.name ?? ""]) : `row ${index + 1}`;
          return (
            <li key={field.fixedRows ? name : index} className="rounded-md bg-haze px-4 pt-2 pb-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-soft first-letter:uppercase">{name}</span>
                <span className="flex">
                  <MoveButtons index={index} count={rows.length} name={name} onMove={(to) => onChange(move(rows, index, to))} />
                  {!field.fixedRows && (
                    <button type="button" onClick={() => onChange(rows.filter((_, i) => i !== index))} className="grid size-10 place-items-center text-soft hover:text-danger">
                      <Trash aria-hidden />
                      <span className="sr-only">Remove {name}</span>
                    </button>
                  )}
                </span>
              </div>
              <Fields fields={fields} values={row} errors={errors} prefix={`${path}.${index}.`} onChange={(next) => onChange(rows.map((item, i) => (i === index ? next : item)))} />
            </li>
          );
        })}
      </ul>
      {!field.fixedRows && (
        <button type="button" onClick={() => onChange([...rows, emptyValues(all)])} className="button button-line mt-4">
          <Plus weight="bold" aria-hidden /> Add a row
        </button>
      )}
    </fieldset>
  );
}

/** Puts the cursor on the first field with a problem. */
export function focusFirstError(root: HTMLElement | null, errors: Errors) {
  requestAnimationFrame(() => {
    const inputs = [...(root?.querySelectorAll<HTMLElement>("[data-path]") ?? [])];
    inputs.find((input) => errors[input.dataset.path ?? ""])?.focus();
  });
}
