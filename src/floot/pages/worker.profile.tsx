import { useState } from "react";
import { Helmet } from "react-helmet";
import { X } from "lucide-react";
import { useAppMutation, useCategories, useMyProfile } from "../helpers/useAppData";
import { OutputType as Profile } from "../endpoints/profile/me_GET.schema";
import { postUpdateWorkerProfile } from "../endpoints/profile/update_worker_POST.schema";
import { postSubmitBackgroundCheck } from "../endpoints/worker/background_check_POST.schema";
import { Availability } from "../helpers/schema";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { InfoRows } from "../components/InfoRows";
import { Input } from "../components/Input";
import { LogoutButton } from "../components/LogoutButton";
import { HelpLink } from "../components/HelpLink";
import { LicensesCard } from "../components/LicensesCard";
import { PageHeader } from "../components/PageHeader";
import { ProfileHero } from "../components/ProfileHero";
import { ReviewsCard } from "../components/ReviewsCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { Skeleton } from "../components/Skeleton";
import { Spinner } from "../components/Spinner";
import { Textarea } from "../components/Textarea";
import styles from "./worker.profile.module.css";

const AVAILABILITY: Record<Availability, string> = {
  full_time: "Full time",
  part_time: "Part time",
  flexible: "Flexible",
};

const BG_STATUS = {
  unsubmitted: { label: "Not Submitted", icon: "○", variant: "outline" },
  pending: { label: "Pending Review", icon: "⏳", variant: "warning" },
  passed: { label: "Passed", icon: "✓", variant: "success" },
  failed: { label: "Failed", icon: "✗", variant: "destructive" },
} as const;

function EditProfileForm({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const worker = profile.worker!;
  const [skills, setSkills] = useState<string[]>(worker.skillsTags);
  const [skillInput, setSkillInput] = useState("");
  const [min, setMin] = useState(String(worker.hourlyRateMin));
  const [max, setMax] = useState(String(worker.hourlyRateMax));
  const [availability, setAvailability] = useState<Availability>(worker.availability);
  const [experience, setExperience] = useState(String(worker.experienceYears));
  const [bio, setBio] = useState(worker.bio);
  const [phone, setPhone] = useState(profile.user.phone ?? "");
  const save = useAppMutation(postUpdateWorkerProfile, "Profile updated");

  const addSkill = () => {
    const s = skillInput.trim().toLowerCase();
    if (s && !skills.includes(s)) setSkills([...skills, s]);
    setSkillInput("");
  };

  return (
    <div className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Skills & Tags</span>
        <div className={styles.skillInput}>
          <Input
            placeholder="Type a skill and press Enter"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <Button variant="secondary" onClick={addSkill}>Add</Button>
        </div>
      </label>
      <div className={styles.skills}>
        {skills.map((s) => (
          <span key={s} className={styles.skillEditable}>
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => setSkills(skills.filter((x) => x !== s))}>
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Min $/hr</span>
          <Input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Max $/hr</span>
          <Input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} />
        </label>
      </div>
      <div className={styles.row}>
        <div className={styles.field}>
          <span className={styles.label}>Availability</span>
          <Select value={availability} onValueChange={(v) => setAvailability(v as Availability)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(AVAILABILITY).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className={styles.field}>
          <span className={styles.label}>Years of experience</span>
          <Input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} />
        </label>
      </div>
      <label className={styles.field}>
        <span className={styles.label}>Phone</span>
        <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>Bio</span>
        <Textarea rows={3} maxLength={1000} placeholder="Tell employers about your experience" value={bio} onChange={(e) => setBio(e.target.value)} />
      </label>
      <div className={styles.formActions}>
        <Button variant="secondary" onClick={onDone}>Cancel</Button>
        <Button
          disabled={save.isPending}
          onClick={() =>
            save.mutate(
              {
                skillsTags: skills,
                hourlyRateMin: Number(min) || 0,
                hourlyRateMax: Number(max) || 0,
                availability,
                experienceYears: Math.max(0, Math.round(Number(experience) || 0)),
                bio,
                phone,
              },
              { onSuccess: onDone }
            )
          }
        >
          {save.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}

export default function WorkerProfilePage() {
  const { data, isFetching, error, refetch } = useMyProfile();
  const categories = useCategories();
  const [editing, setEditing] = useState(false);
  const submitCheck = useAppMutation(postSubmitBackgroundCheck, "Background check submitted");

  if (isFetching && !data) {
    return (
      <div className={styles.stack}>
        <Skeleton className={styles.heroSkeleton} />
        <Skeleton className={styles.cardSkeleton} />
      </div>
    );
  }
  if (error || !data?.worker) {
    return (
      <EmptyState
        icon="⚠️"
        title="Couldn't load your profile"
        description={error?.message ?? "No worker profile found for this account."}
        action={<Button variant="outline" onClick={() => refetch()}>Try again</Button>}
      />
    );
  }

  const { user, worker, rating, recentReviews, gigsCompleted } = data;
  const bg = BG_STATUS[worker.backgroundCheckStatus];

  return (
    <>
      <Helmet>
        <title>Profile · UrGigs</title>
      </Helmet>
      <PageHeader title="Settings & Profile" subtitle="Manage your worker profile" />
      <div className={styles.stack}>
        <ProfileHero
          name={user.displayName}
          email={user.email}
          badge={worker.isVerified ? <Badge variant="success">✓ Verified Worker</Badge> : undefined}
          stats={[
            { label: "Gigs Done", value: gigsCompleted },
            { label: "Rating", value: rating.count ? `⭐ ${rating.average.toFixed(1)}` : "New" },
          ]}
        />

        <ReviewsCard title="Ratings & Reviews" rating={rating} reviews={recentReviews} />

        <section className={styles.card} data-testid="background-check-card">
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Background Check</h2>
            <Badge variant={bg.variant}>
              {bg.icon} {bg.label}
            </Badge>
          </div>
          {(worker.backgroundCheckStatus === "unsubmitted" || worker.backgroundCheckStatus === "failed") && (
            <>
              <p className={styles.text}>
                {worker.backgroundCheckStatus === "failed"
                  ? "Your last background check did not pass. Contact support, or resubmit once resolved."
                  : "Submit a background check to get verified and appear in employer searches."}
              </p>
              <Button disabled={submitCheck.isPending} onClick={() => submitCheck.mutate({})}>
                {submitCheck.isPending ? (
                  <>
                    <Spinner size="sm" /> Submitting…
                  </>
                ) : (
                  "Submit Background Check"
                )}
              </Button>
            </>
          )}
          {worker.backgroundCheckStatus === "pending" && (
            <p className={styles.text}>Your background check is being reviewed. This typically takes 1-3 business days.</p>
          )}
          {worker.backgroundCheckStatus === "passed" && (
            <p className={styles.text}>You're approved to accept all gig types.</p>
          )}
        </section>

        {(categories.data?.licensedEnabled || data.licenses.length > 0) && <LicensesCard licenses={data.licenses} />}

        {editing ? (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Edit Profile</h2>
            <EditProfileForm profile={data} onDone={() => setEditing(false)} />
          </section>
        ) : (
          <>
            <section className={styles.card}>
              <div className={styles.cardHead}>
                <h2 className={styles.cardTitle}>Skills & Tags</h2>
                <Button variant="link" size="sm" onClick={() => setEditing(true)}>Edit</Button>
              </div>
              {worker.skillsTags.length ? (
                <div className={styles.skills}>
                  {worker.skillsTags.map((s) => (
                    <span key={s} className={styles.skill}>{s}</span>
                  ))}
                </div>
              ) : (
                <p className={styles.text}>Add skills so employers can find you.</p>
              )}
              {worker.bio && <p className={styles.text}>{worker.bio}</p>}
            </section>
            <InfoRows
              title="Account Info"
              action={<Button variant="link" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
              rows={[
                ["Phone", user.phone],
                ["Availability", AVAILABILITY[worker.availability]],
                ["Rate Range", `$${worker.hourlyRateMin} - $${worker.hourlyRateMax}/hr`],
                ["Experience", `${worker.experienceYears} year${worker.experienceYears !== 1 ? "s" : ""}`],
              ]}
            />
          </>
        )}
        <HelpLink subject="UrGigs help (worker)" role="worker" />
        <LogoutButton />
      </div>
    </>
  );
}