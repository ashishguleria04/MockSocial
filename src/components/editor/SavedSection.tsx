"use client";

import { DndContext, DragOverlay, MouseSensor, pointerWithin, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { Folder, FolderInput, FolderPlus, Layers, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { MockupCollection, SavedMockup } from "@/store/slices/createSavedMockupsSlice";
import { useChatStore } from "@/store/useChatStore";
import { LibraryItem } from "./LibraryItem";
import { Section } from "./Section";
import { useUndoable } from "./use-undo";

const COLORS = ["#ff5c2e", "#2c6bed", "#17806d", "#a254c8", "#d9a400", "#d6336c"];
const ALL = "all";

const count = (n: number) => `${n} ${n === 1 ? "mockup" : "mockups"}`;

export function SavedSection({ onSave }: { onSave: () => void }) {
  const { savedMockups, collections, assignToCollection } = useChatStore(
    useShallow((s) => ({ savedMockups: s.savedMockups, collections: s.collections, assignToCollection: s.assignToCollection })),
  );
  const undoable = useUndoable();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [dragged, setDragged] = useState<SavedMockup | null>(null);
  // Touch needs a short hold, so that a swipe still scrolls
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  const open = collections.find((c) => c.id === openId);
  const shown = open ? savedMockups.filter((m) => m.collectionId === open.id) : savedMockups;

  const move = (mockup: SavedMockup, to: string | null) => {
    if ((mockup.collectionId ?? null) === to) return;
    const name = collections.find((c) => c.id === to)?.name;
    undoable(name ? `Moved to “${name}”` : "Taken out of its collection", () => assignToCollection(mockup.id, to));
  };

  return (
    <Section title="Saved" action={<Button variant="secondary" size="sm" onClick={onSave}>Save current</Button>}>
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={({ active }) => setDragged(savedMockups.find((m) => m.id === active.id) ?? null)}
        onDragCancel={() => setDragged(null)}
        onDragEnd={({ over }) => {
          if (dragged && over) move(dragged, over.id === ALL ? null : String(over.id));
          setDragged(null);
        }}
      >
        <div className="-mx-2 mb-4">
          <CollectionRow id={ALL} icon={<Layers />} name="All mockups" total={savedMockups.length} selected={!open} onClick={() => setOpenId(null)} />
          {collections.map((c) => (
            <CollectionRow
              key={c.id}
              id={c.id}
              icon={<Folder style={{ color: c.color, fill: c.color }} />}
              name={c.name}
              total={savedMockups.filter((m) => m.collectionId === c.id).length}
              selected={c.id === open?.id}
              onClick={() => setOpenId(c.id)}
            />
          ))}
          {creating ? (
            <NewCollection
              color={COLORS[collections.length % COLORS.length]}
              onDone={(id) => {
                setCreating(false);
                if (id) setOpenId(id);
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground lg:h-10"
            >
              <FolderPlus className="size-[1.125rem]" /> New collection
            </button>
          )}
        </div>

        {open && <CollectionHeader key={open.id} collection={open} total={shown.length} />}

        {shown.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {open
              ? "Nothing in this collection yet. Drag a saved mockup onto it, or use the folder button next to one."
              : "Nothing saved yet. Saved mockups stay in this browser, on this device."}
          </p>
        ) : (
          <ul className="-mx-2 grid">
            {shown.map((mockup) => (
              <SavedRow key={mockup.id} mockup={mockup} collections={collections} onMove={(to) => move(mockup, to)} />
            ))}
          </ul>
        )}

        {createPortal(
          <DragOverlay dropAnimation={null}>
            {dragged && <div className="w-fit max-w-64 truncate rounded-xl bg-foreground px-3 py-2 text-sm font-semibold text-background">{dragged.name}</div>}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
    </Section>
  );
}

/** A collection in the list. Mockups can be dropped on it. */
function CollectionRow({ id, icon, name, total, selected, onClick }: { id: string; icon: ReactNode; name: string; total: number; selected: boolean; onClick: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors hover:bg-secondary/70 lg:h-10 [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
        selected && "bg-secondary",
        isOver && "bg-secondary outline-2 -outline-offset-2 outline-foreground",
      )}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <span className="text-[0.8125rem] tabular-nums text-muted-foreground" aria-label={count(total)}>{total}</span>
    </button>
  );
}

function NewCollection({ color, onDone }: { color: string; onDone: (id?: string) => void }) {
  const createCollection = useChatStore((s) => s.createCollection);
  return (
    <form
      className="mt-1 flex items-center gap-2 px-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        onDone(createCollection(String(form.get("name")), String(form.get("color"))));
      }}
      onKeyDown={(e) => e.key === "Escape" && onDone()}
    >
      <input type="color" name="color" defaultValue={color} aria-label="Collection color" className="size-9 shrink-0 cursor-pointer rounded-lg bg-transparent" />
      <Input name="name" autoFocus required autoComplete="off" placeholder="Collection name" aria-label="Collection name" className="min-w-0" />
      <Button type="submit">Add</Button>
    </form>
  );
}

/** The open collection's name, ready to change, and its delete button. */
function CollectionHeader({ collection, total }: { collection: MockupCollection; total: number }) {
  const { renameCollection, deleteCollection } = useChatStore(
    useShallow((s) => ({ renameCollection: s.renameCollection, deleteCollection: s.deleteCollection })),
  );
  const undoable = useUndoable();
  const [asking, setAsking] = useState(false);

  const remove = (withMockups: boolean) => {
    setAsking(false);
    undoable(`Deleted “${collection.name}”`, () => deleteCollection(collection.id, withMockups));
  };

  return (
    <div className="mb-2 flex items-center gap-1">
      <Input
        aria-label="Rename collection"
        defaultValue={collection.name}
        autoComplete="off"
        className="min-w-0 font-semibold"
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onBlur={(e) => {
          const name = e.target.value.trim();
          if (name) renameCollection(collection.id, name);
          else e.target.value = collection.name;
        }}
      />
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${collection.name}`}
        title="Delete collection"
        className="shrink-0 hover:text-destructive"
        onClick={() => (total === 0 ? remove(false) : setAsking(true))}
      >
        <Trash2 />
      </Button>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent title={`Delete “${collection.name}”?`} description={`It has ${count(total)} in it.`}>
          <div className="grid gap-2">
            <Button variant="secondary" onClick={() => remove(false)}>Delete the collection only</Button>
            <Button variant="secondary" className="text-destructive" onClick={() => remove(true)}>Delete it and {count(total)}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SavedRow({ mockup, collections, onMove }: { mockup: SavedMockup; collections: MockupCollection[]; onMove: (to: string | null) => void }) {
  const { loadMockup, deleteMockup } = useChatStore(useShallow((s) => ({ loadMockup: s.loadMockup, deleteMockup: s.deleteMockup })));
  const undoable = useUndoable();
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: mockup.id });

  return (
    <li className={cn("flex items-center", isDragging && "opacity-40")}>
      <div ref={setNodeRef} {...listeners} className="flex min-w-0 flex-1">
        <LibraryItem
          platform={mockup.platform}
          title={mockup.name}
          detail={`${mockup.mockupType === "chat" ? "Chat" : "Post"}, ${new Date(mockup.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}`}
          onClick={() => undoable(`Opened “${mockup.name}”`, () => loadMockup(mockup.id))}
        />
      </div>
      {collections.length > 0 && (
        <span className="relative grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-foreground">
          <FolderInput className="size-[1.125rem]" />
          <select
            aria-label={`Move ${mockup.name} to a collection`}
            title="Move to collection"
            value={mockup.collectionId ?? ""}
            onChange={(e) => onMove(e.target.value || null)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            <option value="">No collection</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </span>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${mockup.name}`}
        title="Delete"
        className="hover:text-destructive"
        onClick={() => undoable(`Deleted “${mockup.name}”`, () => deleteMockup(mockup.id))}
      >
        <Trash2 />
      </Button>
    </li>
  );
}
