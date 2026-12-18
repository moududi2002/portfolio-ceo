"use client";

import { type CollectionDef, emptyValues } from "@portfolio/content";
import { DotsSixVertical, MagnifyingGlass, PencilSimple, Plus, Star } from "@phosphor-icons/react";
import { Reorder, useDragControls } from "motion/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, api, messageOf } from "@/lib/admin-api";
import { type Errors, Fields, focusFirstError, move, MoveButtons, type Values } from "./fields";
import { LoadState } from "./load-state";
import { PageTitle } from "./shell";
import { useToast } from "./toast";
import { useResource } from "./use-resource";

type Row = Values & { id: string };

export function CollectionEditor({ def }: { def: CollectionDef }) {
  const path = `/admin/content/${def.key}`;
  const { data: rows, setData: setRows, problem, load } = useResource<Row[]>(path);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [search, setSearch] = useState("");
  const toast = useToast();

  async function saveOrder(next: Row[]) {
    setRows(next);
    try {
      await api(`${path}/order`, { method: "PUT", json: { ids: next.map((row) => row.id) } });
      toast("Order saved");
    } catch (error) {
      toast(messageOf(error), "bad");
      void load();
    }
  }

  const words = search.trim().toLowerCase();
  const shown = rows?.filter((row) => !words || JSON.stringify(Object.values(row)).toLowerCase().includes(words)) ?? [];
  const sortable = def.sort === "manual" && !words;

  return (
    <>
      <PageTitle title={def.label} help={def.help}>
        <button type="button" onClick={() => setEditing("new")} className="button button-solid">
          <Plus weight="bold" aria-hidden /> Add {def.singular}
        </button>
      </PageTitle>

      {rows ? (
        <>
          {rows.length > 8 && (
            <div className="relative mb-4">
              <MagnifyingGlass aria-hidden className="absolute top-3.5 left-3.5 size-5 text-soft" />
              <input type="search" aria-label={`Search ${def.label.toLowerCase()}`} placeholder={`Search ${rows.length} entries`} value={search} onChange={(event) => setSearch(event.target.value)} className="field pl-11" />
            </div>
          )}
          {shown.length === 0 && (
            <p className="border-t border-line py-10 text-soft">
              {words ? "Nothing matches this search." : `Nothing here yet. This section stays hidden on the website until you add a ${def.singular}.`}
            </p>
          )}
          <Reorder.Group as="ul" axis="y" values={shown} onReorder={(next) => sortable && setRows(next)} className="border-b border-line">
            {shown.map((row, index) => (
              <EntryRow
                key={row.id}
                def={def}
                row={row}
                index={index}
                count={shown.length}
                sortable={sortable}
                onEdit={() => setEditing(row)}
                onMove={(to) => saveOrder(move(rows, index, to))}
                onDrop={() => saveOrder(rows)}
              />
            ))}
          </Reorder.Group>
        </>
      ) : (
        <LoadState problem={problem} retry={load} />
      )}

      {editing && (
        <EntryDialog
          def={def}
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onDone={(text) => {
            setEditing(null);
            toast(text);
            void load();
          }}
        />
      )}
    </>
  );
}

interface EntryRowProps {
  def: CollectionDef;
  row: Row;
  index: number;
  count: number;
  sortable: boolean;
  onEdit: () => void;
  onMove: (to: number) => void;
  onDrop: () => void;
}

function EntryRow({ def, row, index, count, sortable, onEdit, onMove, onDrop }: EntryRowProps) {
  const drag = useDragControls();
  const title = String(row[def.titleField] ?? "");
  const meta = def.metaFields
    .map((name) => {
      const value = row[name];
      const option = def.fields.find((field) => field.name === name)?.options?.find((item) => item.value === value);
      return option?.label ?? (Array.isArray(value) ? value.join(", ") : String(value ?? ""));
    })
    .filter(Boolean)
    .join(", ");

  return (
    <Reorder.Item as="li" value={row} dragListener={false} dragControls={drag} onDragEnd={onDrop} className="flex items-center gap-2 border-t border-line bg-white py-2">
      {sortable && (
        <span onPointerDown={(event) => drag.start(event)} className="grid h-10 w-7 shrink-0 cursor-grab touch-none place-items-center text-soft active:cursor-grabbing" aria-hidden>
          <DotsSixVertical weight="bold" size={20} />
        </span>
      )}
      <button type="button" onClick={onEdit} className="group min-w-0 flex-1 py-1.5 text-left">
        <span className="block font-semibold group-hover:text-tie">
          {row.featured === true && (
            <>
              <Star weight="fill" className="mr-1.5 inline -translate-y-px text-butter-deep" aria-hidden />
              <span className="sr-only">Featured: </span>
            </>
          )}
          {title}
        </span>
        {meta && <span className="block truncate text-[0.95rem] text-soft">{meta}</span>}
      </button>
      {sortable && <MoveButtons index={index} count={count} name={title} onMove={onMove} />}
      <button type="button" onClick={onEdit} className="grid size-10 shrink-0 place-items-center text-soft hover:text-tie">
        <PencilSimple size={19} aria-hidden />
        <span className="sr-only">Edit {title}</span>
      </button>
    </Reorder.Item>
  );
}

function EntryDialog({ def, row, onClose, onDone }: { def: CollectionDef; row: Row | null; onClose: () => void; onDone: (text: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<Values>(() => row ?? emptyValues(def.fields));
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const path = `/admin/content/${def.key}`;
  const name = def.singular.charAt(0).toUpperCase() + def.singular.slice(1);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function close() {
    if (!dirty || window.confirm("Close without saving your changes?")) onClose();
  }

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setProblem("");
    try {
      await action();
      onDone(done);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.fields);
        focusFirstError(dialog.current, error.fields);
      }
      setProblem(messageOf(error));
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const { id, ...json } = values;
    void run(() => api(row ? `${path}/${row.id}` : path, { method: row ? "PUT" : "POST", json }), `${name} ${row ? "saved" : "added"}`);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="entry-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-2xl bg-white text-ink backdrop:bg-ink/45 open:animate-[slide-in_0.28s_var(--ease-out-soft)]"
    >
      <form noValidate onSubmit={save} className="flex h-full flex-col">
        <header className="border-b border-line px-5 py-4 sm:px-8">
          <h2 id="entry-title" className="text-2xl font-medium">
            {row ? `Edit ${def.singular}` : `Add ${def.singular}`}
          </h2>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <Fields
            fields={def.fields}
            values={values}
            errors={errors}
            onChange={(next) => {
              setValues(next);
              setDirty(true);
            }}
          />
        </div>
        <footer className="border-t border-line px-5 py-4 sm:px-8">
          {problem && (
            <p role="alert" className="mb-3 text-danger">
              {problem}
            </p>
          )}
          {confirming && row ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="mr-auto">Delete this {def.singular}? This cannot be undone.</p>
              <button type="button" onClick={() => setConfirming(false)} className="button button-line">
                Keep
              </button>
              <button type="button" disabled={busy} onClick={() => run(() => api(`${path}/${row.id}`, { method: "DELETE" }), `${name} deleted`)} className="button bg-danger text-white">
                Delete
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={busy || (row !== null && !dirty)} className="button button-solid">
                {busy ? "Saving…" : row ? "Save changes" : `Add ${def.singular}`}
              </button>
              <button type="button" onClick={close} className="button button-line">
                Cancel
              </button>
              {row && (
                <button type="button" onClick={() => setConfirming(true)} className="ml-auto min-h-11 font-semibold text-danger hover:underline">
                  Delete
                </button>
              )}
            </div>
          )}
        </footer>
      </form>
    </dialog>
  );
}
