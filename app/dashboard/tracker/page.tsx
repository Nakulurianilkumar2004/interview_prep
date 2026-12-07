import { auth } from "@/lib/auth";
import { listUserApplications } from "@/services/jobs.service";
import { KanbanBoard } from "@/components/jobs/kanban-board";

export const metadata = { title: "Application Tracker" };

export default async function TrackerPage() {
  const session = await auth();
  const rows = await listUserApplications(session!.user!.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Application tracker</h1>
        <p className="text-sm text-muted-foreground">
          Drag cards across the pipeline — Saved → Applied → OA → Interview → Offer / Rejected.
        </p>
      </div>
      <KanbanBoard
        initialCards={rows.map(({ application, posting }) => ({
          id: application.id,
          status: application.status,
          notes: application.notes,
          jdText: application.jdText,
          appliedAt: application.appliedAt?.toISOString() ?? null,
          updatedAt: application.updatedAt.toISOString(),
          title: posting.title,
          company: posting.company,
          location: posting.location,
          url: posting.url,
          postingId: posting.id,
        }))}
      />
    </div>
  );
}
