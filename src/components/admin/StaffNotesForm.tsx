import { saveStaffNoteAction } from "@/app/admin/actions";

export function StaffNotesForm({ id, current }: { id: string; current: string | null }) {
  return (
    <form action={saveStaffNoteAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <textarea
        name="note"
        defaultValue={current ?? ""}
        rows={4}
        placeholder="Tried calling — left a voicemail. Asked about delivery options."
        className="placeholder:text-on-surface-variant/50 w-full resize-y appearance-none rounded border border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-0"
      />
      <button
        type="submit"
        className="rounded bg-surface-container-highest px-4 py-2 text-label-caps uppercase text-on-surface hover:bg-surface-container-high"
      >
        Save note
      </button>
    </form>
  );
}
