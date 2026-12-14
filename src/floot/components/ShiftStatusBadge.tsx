import { Badge } from "./Badge";
import { ShiftStatus } from "../helpers/schema";

const LABELS: Record<ShiftStatus, { label: string; variant: "primary" | "destructive" | "outline" | "secondary" | "success" | "warning" }> = {
  open: { label: "Open", variant: "success" },
  assigned: { label: "Upcoming", variant: "primary" },
  in_progress: { label: "In progress", variant: "warning" },
  completed: { label: "Completed · Pending payout", variant: "warning" },
  paid: { label: "Paid", variant: "success" },
  cancelled: { label: "Cancelled", variant: "outline" },
  disputed: { label: "Disputed", variant: "destructive" },
};

interface ShiftStatusBadgeProps {
  status: ShiftStatus;
  className?: string;
}

export function ShiftStatusBadge({ status, className }: ShiftStatusBadgeProps) {
  const { label, variant } = LABELS[status];
  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}