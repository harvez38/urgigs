import React, { useState } from "react";
import { Helmet } from "react-helmet";
import { useAppMutation, useMyProfile } from "../helpers/useAppData";
import { postUpdateBusinessProfile, schema as businessSchema, InputType as BusinessInput } from "../endpoints/profile/update_business_POST.schema";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Form, FormControl, FormItem, FormLabel, FormMessage, useForm } from "../components/Form";
import { InfoRows } from "../components/InfoRows";
import { Input } from "../components/Input";
import { LogoutButton } from "../components/LogoutButton";
import { HelpLink } from "../components/HelpLink";
import { PageHeader } from "../components/PageHeader";
import { ProfileHero } from "../components/ProfileHero";
import { ReviewsCard } from "../components/ReviewsCard";
import { SaveCardDialog } from "../components/SaveCardDialog";
import { Skeleton } from "../components/Skeleton";
import styles from "./employer.profile.module.css";

function BusinessForm({ initial, onDone }: { initial: BusinessInput; onDone: () => void }) {
  const form = useForm({ schema: businessSchema, defaultValues: initial });
  const save = useAppMutation(postUpdateBusinessProfile, "Profile updated");
  const field = (key: keyof BusinessInput, label: string, placeholder?: string) => (
    <FormItem name={key}>
      <FormLabel>{label}</FormLabel>
      <FormControl>
        <Input
          placeholder={placeholder}
          value={form.values[key] ?? ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setValues((prev) => ({ ...prev, [key]: e.target.value }))}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  );

  return (
    <Form {...form}>
      <form className={styles.form} onSubmit={form.handleSubmit((v) => save.mutate(v, { onSuccess: onDone }))}>
        {field("companyName", "Company Name")}
        {field("industry", "Industry", "Hospitality")}
        {field("address", "Address", "450 Market Street")}
        <div className={styles.row}>
          {field("city", "City")}
          {field("state", "State", "CA")}
        </div>
        <div className={styles.row}>
          {field("zipCode", "ZIP")}
          {field("phone", "Phone")}
        </div>
        {field("description", "About", "What your business does")}
        <div className={styles.formActions}>
          <Button variant="secondary" onClick={onDone}>Cancel</Button>
          <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </Form>
  );
}

export default function EmployerProfilePage() {
  const { data, isFetching, error, refetch } = useMyProfile();
  const [editing, setEditing] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);

  if (isFetching && !data) {
    return (
      <div className={styles.stack}>
        <Skeleton className={styles.heroSkeleton} />
        <Skeleton className={styles.cardSkeleton} />
      </div>
    );
  }
  if (error || !data?.business) {
    return (
      <EmptyState
        icon="⚠️"
        title="Couldn't load your profile"
        description={error?.message ?? "No business profile found for this account."}
        action={<Button variant="outline" onClick={() => refetch()}>Try again</Button>}
      />
    );
  }

  const { user, business, rating, recentReviews, gigsCompleted } = data;

  return (
    <>
      <Helmet>
        <title>Profile · UrGigs</title>
      </Helmet>
      <PageHeader title="Settings & Profile" subtitle="Manage your business profile" />
      <div className={styles.stack}>
        <ProfileHero
          name={user.displayName}
          email={user.email}
          badge={business.verified ? <Badge variant="success">✓ Verified Business</Badge> : undefined}
          stats={[
            { label: "Shifts paid", value: gigsCompleted },
            { label: "Rating", value: rating.count ? `⭐ ${rating.average.toFixed(1)}` : "New" },
          ]}
        />

        <ReviewsCard title="Ratings from Workers" rating={rating} reviews={recentReviews} />

        {business.freeShifts > 0 && (
          <p className={styles.freeShift}>
            🎁 {business.freeShifts === 1 ? "Your next shift has" : `Your next ${business.freeShifts} shifts have`} no UrGigs
            service fee. You'll only pay the worker's hourly rate.
          </p>
        )}

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Payment Methods</h2>
          <div className={styles.payment}>
            <span className={styles.cardIcon}>💳</span>
            {business.hasPaymentMethod ? (
              <div className={styles.paymentText}>
                <p className={styles.cardNumber}>•••• •••• •••• {business.paymentLastFour}</p>
                <p className={styles.cardMeta}>
                  {(business.paymentBrand ?? "card").toUpperCase()} · Charged when you approve a shift
                </p>
              </div>
            ) : (
              <p className={styles.cardMeta}>No payment method saved</p>
            )}
            {business.hasPaymentMethod && <Badge variant="success">Active</Badge>}
          </div>
          <Button variant="outline" className={styles.full} onClick={() => setCardOpen(true)}>
            {business.hasPaymentMethod ? "Update Payment Method" : "Add Payment Method"}
          </Button>
        </section>

        {editing ? (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Business Information</h2>
            <BusinessForm
              initial={{
                companyName: business.companyName,
                industry: business.industry,
                description: business.description,
                address: business.address,
                city: business.city,
                state: business.state,
                zipCode: business.zipCode,
                phone: user.phone ?? "",
              }}
              onDone={() => setEditing(false)}
            />
          </section>
        ) : (
          <InfoRows
            title="Business Information"
            action={<Button variant="link" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
            rows={[
              ["Company", business.companyName],
              ["Industry", business.industry],
              ["Address", business.address],
              ["Location", [business.city, business.state].filter(Boolean).join(", ")],
              ["About", business.description],
            ]}
          />
        )}

        <InfoRows
          title="Account Info"
          rows={[
            ["Email", user.email],
            ["Phone", user.phone],
            ["Member Since", user.createdAt?.toLocaleDateString("en-US", { month: "short", year: "numeric" })],
          ]}
        />
        <HelpLink subject="UrGigs help (employer)" role="business" />
        <LogoutButton />
      </div>
      <SaveCardDialog open={cardOpen} onOpenChange={setCardOpen} />
    </>
  );
}