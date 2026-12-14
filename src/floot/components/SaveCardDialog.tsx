import { FormEvent, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { Button } from "./Button";
import { Input } from "./Input";
import { Skeleton } from "./Skeleton";
import { useAppMutation } from "../helpers/useAppData";
import { useStripePromise } from "../helpers/useStripePromise";
import { postCreateSetupIntent } from "../endpoints/payments/setup_intent_POST.schema";
import { postSaveCard } from "../endpoints/payments/save_card_POST.schema";
import styles from "./SaveCardDialog.module.css";

// Stripe's card field renders in its own iframe, so it can't read CSS variables; mirror the theme here.
const CARD_STYLE = {
  base: {
    color: "#f2efe9",
    fontSize: "16px",
    fontFamily: "system-ui, sans-serif",
    iconColor: "#ffc107",
    "::placeholder": { color: "#8a8f9c" },
  },
  invalid: { color: "#ff6b6b", iconColor: "#ff6b6b" },
};

/**
 * A single card field (number · MM/YY · CVC · ZIP). Card only on purpose: shifts are charged off-session
 * the moment the employer approves, which bank debits can't do.
 */
function CardForm({ clientSecret, onSaved }: { clientSecret: string; onSaved: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [complete, setComplete] = useState(false);
  const save = useAppMutation(postSaveCard, (o) => `${o.brand.toUpperCase()} ending ${o.lastFour} saved`);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const card = elements?.getElement(CardElement);
    if (!stripe || !card) return;
    setError(null);
    setConfirming(true);
    const result = await stripe.confirmCardSetup(clientSecret, { payment_method: { card } });
    setConfirming(false);
    if (result.error) {
      setError(result.error.message ?? "Your card couldn't be saved.");
      return;
    }
    save.mutate({ setupIntentId: result.setupIntent.id }, { onSuccess: onSaved });
  };

  const busy = confirming || save.isPending;
  return (
    <form onSubmit={submit} className={styles.form}>
      <div className={styles.field}>
        <span className={styles.label}>Card</span>
        <div className={styles.cardBox}>
          <CardElement
            options={{ style: CARD_STYLE, hidePostalCode: false }}
            onChange={(ev) => {
              setComplete(ev.complete);
              setError(ev.error?.message ?? null);
            }}
          />
        </div>
      </div>
      {error && <p className={styles.error}>⚠️ {error}</p>}
      <DialogFooter className={styles.footer}>
        <Button type="submit" disabled={!stripe || busy || !complete}>
          {busy ? "Saving…" : "Save Payment Method"}
        </Button>
        <p className={styles.secure}>
          <Lock size={12} /> Secured by Stripe. Card details never touch UrGigs servers.
        </p>
      </DialogFooter>
    </form>
  );
}

const luhn = (digits: string) => {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
};

/** Demo mode (no Stripe connected): checks the card in the browser and sends only the last 4 digits. */
function DemoCardForm({ onSaved }: { onSaved: () => void }) {
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const save = useAppMutation(postSaveCard, (o) => `Card ending ${o.lastFour} saved (demo)`);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const digits = number.replace(/\s/g, "");
    const m = expiry.match(/^(\d{2})\/(\d{2})$/);
    const problem = !/^\d{13,19}$/.test(digits) || !luhn(digits)
      ? "Enter a valid card number."
      : !m || Number(m[1]) < 1 || Number(m[1]) > 12 || new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date()
        ? "Enter a future expiry as MM/YY."
        : !/^\d{3,4}$/.test(cvc)
          ? "Enter the 3 or 4 digit CVC."
          : null;
    setError(problem);
    if (!problem) save.mutate({ demoLastFour: digits.slice(-4) }, { onSuccess: onSaved });
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Card Number</span>
        <Input inputMode="numeric" placeholder="4242 4242 4242 4242" maxLength={23} value={number} onChange={(e) => setNumber(e.target.value.replace(/[^\d\s]/g, ""))} />
      </label>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Expiry</span>
          <Input placeholder="MM/YY" maxLength={5} value={expiry} onChange={(e) => setExpiry(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>CVC</span>
          <Input inputMode="numeric" placeholder="123" maxLength={4} value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))} />
        </label>
      </div>
      {error && <p className={styles.error}>⚠️ {error}</p>}
      <DialogFooter className={styles.footer}>
        <Button type="submit" disabled={save.isPending || !number || !expiry || !cvc}>
          {save.isPending ? "Saving…" : "Save Payment Method"}
        </Button>
        <p className={styles.secure}>
          <Lock size={12} /> Demo mode: no real charges. Only the last 4 digits are stored.
        </p>
      </DialogFooter>
    </form>
  );
}

interface SaveCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
}

/** Saves the employer's card with Stripe Elements; it's charged when they approve a completed shift. */
export function SaveCardDialog({ open, onOpenChange, className }: SaveCardDialogProps) {
  const { stripe, demo, error: configError } = useStripePromise();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  // A fresh SetupIntent each time the dialog opens (real Stripe only)
  useEffect(() => {
    if (!open || demo) {
      setClientSecret(null);
      setSetupError(null);
      return;
    }
    let cancelled = false;
    postCreateSetupIntent()
      .then((r) => !cancelled && setClientSecret(r.clientSecret))
      .catch((e: Error) => !cancelled && setSetupError(e.message));
    return () => {
      cancelled = true;
    };
  }, [open, demo]);

  const problem = configError?.message ?? setupError;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>Add Payment Method</DialogTitle>
          <DialogDescription>
            {demo
              ? "Payments are simulated right now. Use 4242 4242 4242 4242 with any future date."
              : "Your card is charged when you approve a completed shift. In test mode use 4242 4242 4242 4242, any future date and any CVC."}
          </DialogDescription>
        </DialogHeader>
        {demo ? (
          <DemoCardForm onSaved={() => onOpenChange(false)} />
        ) : problem ? (
          <p className={styles.error}>⚠️ {problem}</p>
        ) : stripe && clientSecret ? (
          <Elements stripe={stripe}>
            <CardForm clientSecret={clientSecret} onSaved={() => onOpenChange(false)} />
          </Elements>
        ) : (
          <Skeleton className={styles.loading} />
        )}
      </DialogContent>
    </Dialog>
  );
}