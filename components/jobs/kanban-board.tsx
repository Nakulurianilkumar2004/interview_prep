"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { ExternalLink, GripVertical, NotebookPen, ScanSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type KanbanCard = {
  id: string;
  status: string;
  notes: string | null;
  jdText: string | null;
  appliedAt: string | null;
  updatedAt: string;
  title: string;
  company: string | null;
  location: string | null;
  url: string | null;
  postingId: string;
};

const COLUMNS = [
  { id: "SAVED", label: "Saved" },
  { id: "APPLIED", label: "Applied" },
  { id: "OA", label: "Online Assessment" },
  { id: "INTERVIEW", label: "Interview" },
  { id: "OFFER", label: "Offer" },
  { id: "REJECTED", label: "Rejected" },
] as const;

const COLUMN_VARIANT: Record<string, "default" | "secondary" | "success" | "warning" | "destructive" | "outline"> = {
  SAVED: "secondary",
  APPLIED: "default",
  OA: "warning",
  INTERVIEW: "warning",
  OFFER: "success",
  REJECTED: "destructive",
};

export function KanbanBoard({ initialCards }: { initialCards: KanbanCard[] }) {
  const [cards, setCards] = useState(initialCards);
  const [openCard, setOpenCard] = useState<KanbanCard | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  async function moveCard(cardId: string, status: string) {
    const prev = cards;
    setCards((cs) => cs.map((c) => (c.id === cardId ? { ...c, status } : c)));
    const res = await fetch(`/api/v1/jobs/applications/${cardId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setCards(prev);
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not move card");
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const cardId = String(event.active.id);
    const target = event.over?.id ? String(event.over.id) : null;
    if (!target) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.status === target) return;
    moveCard(cardId, target);
  }

  async function saveNotes(cardId: string, notes: string) {
    const res = await fetch(`/api/v1/jobs/applications/${cardId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    if (res.ok) {
      setCards((cs) => cs.map((c) => (c.id === cardId ? { ...c, notes } : c)));
      toast.success("Notes saved");
      setOpenCard(null);
    } else {
      toast.error("Could not save notes");
    }
  }

  if (cards.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Nothing tracked yet — save roles from the{" "}
          <Link href="/dashboard/jobs" className="font-medium text-foreground underline">
            job feed
          </Link>{" "}
          to build your pipeline.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Desktop: drag-and-drop columns */}
      <div className="hidden lg:block">
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-6 gap-3">
            {COLUMNS.map((col) => (
              <Column
                key={col.id}
                id={col.id}
                label={col.label}
                cards={cards.filter((c) => c.status === col.id)}
                onOpen={setOpenCard}
              />
            ))}
          </div>
        </DndContext>
      </div>

      {/* Mobile: list with a status dropdown per card */}
      <div className="space-y-3 lg:hidden">
        {cards.map((c) => (
          <Card key={c.id}>
            <CardContent className="space-y-2 py-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {[c.company, c.location].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Badge variant={COLUMN_VARIANT[c.status]}>{c.status}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Select value={c.status} onValueChange={(v) => v && moveCard(c.id, v)}>
                  <SelectTrigger className="h-8 flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLUMNS.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button size="icon" variant="ghost" onClick={() => setOpenCard(c)}>
                  <NotebookPen className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <CardDialog card={openCard} onClose={() => setOpenCard(null)} onSaveNotes={saveNotes} />
    </>
  );
}

function Column({
  id,
  label,
  cards,
  onOpen,
}: {
  id: string;
  label: string;
  cards: KanbanCard[];
  onOpen: (c: KanbanCard) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-64 flex-col gap-2 rounded-xl border bg-muted/30 p-2 transition-colors ${
        isOver ? "border-primary/60 bg-primary/5" : ""
      }`}
    >
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <Badge variant="outline" className="tabular-nums">
          {cards.length}
        </Badge>
      </div>
      {cards.map((c) => (
        <DraggableCard key={c.id} card={c} onOpen={onOpen} />
      ))}
    </div>
  );
}

function DraggableCard({ card, onOpen }: { card: KanbanCard; onOpen: (c: KanbanCard) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
  });
  return (
    <div
      ref={setNodeRef}
      style={
        transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined
      }
      className={`rounded-lg border bg-card p-2.5 text-card-foreground shadow-sm ${
        isDragging ? "z-50 opacity-80" : ""
      }`}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...listeners}
          {...attributes}
          className="mt-0.5 cursor-grab touch-none text-muted-foreground"
          aria-label="Drag card"
        >
          <GripVertical className="size-3.5" />
        </button>
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(card)}>
          <p className="truncate text-xs font-medium">{card.title}</p>
          {card.company && (
            <p className="truncate text-[11px] text-muted-foreground">{card.company}</p>
          )}
          {card.notes && <NotebookPen className="mt-1 size-3 text-muted-foreground" />}
        </button>
      </div>
    </div>
  );
}

function CardDialog({
  card,
  onClose,
  onSaveNotes,
}: {
  card: KanbanCard | null;
  onClose: () => void;
  onSaveNotes: (id: string, notes: string) => void;
}) {
  const [notes, setNotes] = useState("");
  return (
    <Dialog
      open={Boolean(card)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        {card && (
          <>
            <DialogHeader>
              <DialogTitle className="pr-6">{card.title}</DialogTitle>
              <DialogDescription>
                {[card.company, card.location].filter(Boolean).join(" · ")}
                {card.appliedAt &&
                  ` · applied ${new Date(card.appliedAt).toLocaleDateString()}`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {card.url && (
                  <Button
                    size="sm"
                    variant="outline"
                    render={<a href={card.url} target="_blank" rel="noopener noreferrer" />}
                  >
                    <ExternalLink className="size-3.5" /> Posting
                  </Button>
                )}
                {card.jdText && (
                  <Button
                    size="sm"
                    variant="outline"
                    render={<Link href={`/dashboard/ats?jd=${card.postingId}`} />}
                  >
                    <ScanSearch className="size-3.5" /> Check ATS match
                  </Button>
                )}
              </div>
              {card.jdText && (
                <div className="max-h-32 overflow-y-auto rounded-lg border p-2 text-xs text-muted-foreground">
                  {card.jdText.slice(0, 1200)}
                </div>
              )}
              <Textarea
                key={card.id}
                defaultValue={card.notes ?? ""}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Application notes — referral contact, OA date, interview prep..."
                className="min-h-24 text-sm"
              />
              <Button className="w-full" onClick={() => onSaveNotes(card.id, notes || (card.notes ?? ""))}>
                Save notes
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
