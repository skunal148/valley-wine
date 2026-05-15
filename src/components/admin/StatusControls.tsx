import { setStatusAction } from "@/app/admin/actions";

const ACTIONS = [
  {
    label: "Confirm",
    value: "CONFIRMED",
    tone: "bg-secondary-container text-on-secondary-container",
  },
  { label: "Picked up", value: "PICKED_UP", tone: "bg-secondary text-on-secondary" },
  { label: "Cancel", value: "CANCELLED", tone: "bg-error-container text-on-error-container" },
  { label: "No-show", value: "NO_SHOW", tone: "bg-surface-container-high text-on-surface" },
] as const;

export function StatusControls({ id, currentStatus }: { id: string; currentStatus: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS.map((a) => {
        const disabled = a.value === currentStatus;
        return (
          <form key={a.value} action={setStatusAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value={a.value} />
            <button
              type="submit"
              disabled={disabled}
              className={`rounded px-4 py-2 text-label-caps uppercase transition-opacity duration-300 ${a.tone} ${disabled ? "cursor-not-allowed opacity-50" : "hover:opacity-90"}`}
            >
              {a.label}
            </button>
          </form>
        );
      })}
    </div>
  );
}
