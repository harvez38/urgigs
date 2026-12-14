import React from "react";
import * as z from "zod";
import { CalendarDays } from "lucide-react";
import { Form, FormControl, FormDescription, FormItem, FormLabel, FormMessage, useForm } from "./Form";
import { Input } from "./Input";
import { Textarea } from "./Textarea";
import { Button } from "./Button";
import { Calendar } from "./Calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Spinner } from "./Spinner";
import { Link } from "react-router-dom";
import { useAppMutation, useCategories, useMyProfile } from "../helpers/useAppData";
import { useStripePromise } from "../helpers/useStripePromise";
import { formatters } from "../helpers/formatters";
import { feeLabel, payFor } from "../helpers/shiftPay";
import { BLOCKED_ROLE_MESSAGE, isBlockedRole, postCreateShift, SHIFT_CATEGORIES } from "../endpoints/shifts/create_POST.schema";
import { requiredLicenseLabel } from "../helpers/licenses";
import styles from "./PostShiftForm.module.css";

const clock = z.string().regex(/^\d{2}:\d{2}$/, "Pick a time");

const formSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Role title is required")
    .max(80)
    .refine((v) => !isBlockedRole(v), BLOCKED_ROLE_MESSAGE),
  description: z.string().trim().min(1, "Description is required").max(2000),
  category: z.enum(SHIFT_CATEGORIES),
  hourlyRate: z.string().refine((v) => Number(v) > 0, "Enter an hourly rate"),
  spots: z.string().refine((v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 20, "1 to 20 workers"),
  date: z.date({ required_error: "Pick a date" }),
  startClock: clock,
  endClock: clock,
  requirements: z.string().max(400),
});

type FormValues = z.infer<typeof formSchema>;

const at = (day: Date, hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
};

interface PostShiftFormProps {
  onPosted?: () => void;
  onCancel?: () => void;
  className?: string;
}

/** "Post a New Shift" form, used in the Employer Hub dialog and on the Post tab. */
export function PostShiftForm({ onPosted, onCancel, className }: PostShiftFormProps) {
  const form = useForm({
    schema: formSchema,
    defaultValues: {
      title: "",
      description: "",
      category: "General",
      hourlyRate: "",
      spots: "1",
      startClock: "09:00",
      endClock: "17:00",
      requirements: "",
    },
  });
  const create = useAppMutation(postCreateShift, "Shift published! Workers are being notified.");
  const profile = useMyProfile();
  const categoryData = useCategories();
  const available = (categoryData.data?.categories ?? []).filter((c) => c.enabled).map((c) => c.name);
  const categoryOptions = available.length ? available : ["General"];
  const licensedEnabled = categoryData.data?.licensedEnabled ?? false;
  const payments = useStripePromise();
  // In demo mode shifts can be posted without a card
  const needsCard = !payments.demo && !payments.isLoading && profile.data?.business && !profile.data.business.hasPaymentMethod;

  const set = (key: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    form.setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (values: FormValues) => {
    const startTime = at(values.date, values.startClock);
    let endTime = at(values.date, values.endClock);
    // An end time earlier than the start means the shift runs past midnight
    if (endTime <= startTime) endTime = new Date(endTime.getTime() + 24 * 3_600_000);

    create.mutate(
      {
        title: values.title,
        description: values.description,
        category: values.category,
        hourlyRate: Number(values.hourlyRate),
        spots: Number(values.spots),
        startTime,
        endTime,
        requirements: values.requirements
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean),
      },
      { onSuccess: () => onPosted?.() }
    );
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Live cost estimate per worker for the scheduled hours
  const rate = Number(form.values.hourlyRate);
  const spots = Math.max(1, Math.min(20, Math.floor(Number(form.values.spots)) || 1));
  const [sh, sm] = (form.values.startClock || "0:0").split(":").map(Number);
  const [eh, em] = (form.values.endClock || "0:0").split(":").map(Number);
  let estHours = (eh * 60 + em - (sh * 60 + sm)) / 60;
  if (estHours <= 0) estHours += 24;
  const freeShifts = profile.data?.business?.freeShifts ?? 0;
  const est = rate > 0 ? payFor(estHours, rate) : null;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={`${styles.form} ${className ?? ""}`}>
        {needsCard && (
          <p className={styles.notice}>
            💳 Add a payment method before posting. You're only charged (shift pay + {feeLabel()} service fee) when you approve the completed shift.{" "}
            <Link to="/employer/profile" className={styles.noticeLink}>Add a card →</Link>
          </p>
        )}
        <FormItem name="title">
          <FormLabel>Role Title *</FormLabel>
          <FormControl>
            <Input placeholder="e.g., Bartender, Event Setup" value={form.values.title} onChange={set("title")} />
          </FormControl>
          <FormDescription>
            {licensedEnabled
              ? "Hiring a CNA, LPN, RN or security officer? Pick the matching licensed category below. Childcare can't be posted."
              : "Licensed roles (CNA, LPN, RN, security officers) are coming soon. Childcare can't be posted."}
          </FormDescription>
          <FormMessage />
        </FormItem>

        <FormItem name="description">
          <FormLabel>Detailed Description *</FormLabel>
          <FormControl>
            <Textarea
              rows={4}
              placeholder="Describe what the worker will be doing..."
              value={form.values.description}
              onChange={set("description")}
            />
          </FormControl>
          <FormMessage />
        </FormItem>

        <div className={styles.row}>
          <FormItem name="category">
            <FormLabel>Category</FormLabel>
            <Select
              value={form.values.category}
              onValueChange={(v) => form.setValues((prev) => ({ ...prev, category: v as FormValues["category"] }))}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {categoryOptions.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>

          <FormItem name="hourlyRate">
            <FormLabel>Hourly Rate ($) *</FormLabel>
            <FormControl>
              <Input type="number" inputMode="decimal" min="1" step="0.5" placeholder="25" value={form.values.hourlyRate} onChange={set("hourlyRate")} />
            </FormControl>
            <FormMessage />
          </FormItem>
        </div>

        {requiredLicenseLabel(form.values.category) && (
          <p className={styles.notice}>
            🪪 Only workers with a <b>{requiredLicenseLabel(form.values.category)}</b> license verified by UrGigs (checked
            against Florida's public records, valid through the shift) can claim this shift. You're still responsible for
            confirming they're a fit for your facility's requirements.
          </p>
        )}

        <FormItem name="spots">
          <FormLabel>Workers Needed *</FormLabel>
          <FormControl>
            <Input type="number" inputMode="numeric" min="1" max="20" step="1" value={form.values.spots} onChange={set("spots")} />
          </FormControl>
          <FormDescription>Each worker claims their own spot and is paid separately</FormDescription>
          <FormMessage />
        </FormItem>

        <FormItem name="date">
          <FormLabel>Date *</FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button variant="outline" className={styles.dateButton}>
                  <CalendarDays size={16} />
                  {form.values.date ? formatters.longDay(form.values.date) : "Pick a date"}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent align="start" removeBackgroundAndPadding>
              <Calendar
                mode="single"
                selected={form.values.date}
                disabled={{ before: today }}
                onSelect={(d: Date | undefined) => form.setValues((prev) => ({ ...prev, date: d as Date }))}
              />
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>

        <div className={styles.row}>
          <FormItem name="startClock">
            <FormLabel>Start Time *</FormLabel>
            <FormControl>
              <Input type="time" value={form.values.startClock} onChange={set("startClock")} />
            </FormControl>
            <FormMessage />
          </FormItem>
          <FormItem name="endClock">
            <FormLabel>End Time *</FormLabel>
            <FormControl>
              <Input type="time" value={form.values.endClock} onChange={set("endClock")} />
            </FormControl>
            <FormMessage />
          </FormItem>
        </div>

        <FormItem name="requirements">
          <FormLabel>Requirements</FormLabel>
          <FormControl>
            <Input placeholder="Black attire, Food handler card" value={form.values.requirements} onChange={set("requirements")} />
          </FormControl>
          <FormDescription>Separate with commas</FormDescription>
          <FormMessage />
        </FormItem>

        {est && (
          <div className={styles.estimate}>
            <p className={styles.estimateTitle}>Estimated cost{spots > 1 ? " per worker" : ""}</p>
            <dl className={styles.estimateRows}>
              <div><dt>Worker pay ({formatters.hours(estHours)} × {formatters.money(rate)})</dt><dd>{formatters.money(est.gross, 2)}</dd></div>
              <div><dt>UrGigs service fee ({feeLabel()})</dt><dd>{formatters.money(est.fee, 2)}</dd></div>
              <div className={styles.estimateTotal}><dt>Total{spots > 1 ? ` × ${spots} workers` : ""}</dt><dd>{formatters.money(est.employerTotal * spots, 2)}</dd></div>
            </dl>
            <p className={styles.estimateNote}>
              {freeShifts > 0
                ? `🎁 You have ${freeShifts} free shift${freeShifts === 1 ? "" : "s"}: no service fee on your next paid ${freeShifts === 1 ? "shift" : "shifts"}. `
                : ""}
              Charged only after you approve the hours actually worked.
            </p>
          </div>
        )}

        <div className={styles.actions}>
          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={create.isPending || !!needsCard}>
            {create.isPending ? (
              <>
                <Spinner size="sm" /> Publishing…
              </>
            ) : (
              "Publish Shift"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}