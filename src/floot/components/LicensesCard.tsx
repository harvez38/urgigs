import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useAppMutation } from "../helpers/useAppData";
import { formatExpiry, isExpired, LICENSE_INFO, LICENSE_TYPES, LicenseType, WorkerLicenseView } from "../helpers/licenses";
import { postSaveLicense } from "../endpoints/worker/license_POST.schema";
import { postDeleteLicense } from "../endpoints/worker/license_delete_POST.schema";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Input } from "./Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Spinner } from "./Spinner";
import styles from "./LicensesCard.module.css";

function StatusBadge({ license }: { license: WorkerLicenseView }) {
  if (license.status === "verified" && isExpired(license.expiresOn)) return <Badge variant="destructive">Expired</Badge>;
  if (license.status === "verified") return <Badge variant="success">✓ Verified</Badge>;
  if (license.status === "rejected") return <Badge variant="destructive">✗ Not verified</Badge>;
  return <Badge variant="warning">⏳ Pending review</Badge>;
}

/**
 * Worker profile card for professional licenses (CNA, LPN, RN, Security Class D). Licenses are
 * verified by an admin against Florida's public records before the worker can claim licensed shifts.
 */
export function LicensesCard({ licenses }: { licenses: WorkerLicenseView[] }) {
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<LicenseType>("cna");
  const [number, setNumber] = useState("");
  const [expires, setExpires] = useState("");
  const save = useAppMutation(postSaveLicense, "License submitted. We'll verify it with the state, usually within 1 business day.");
  const remove = useAppMutation(postDeleteLicense, "License removed");

  const startEdit = (l?: WorkerLicenseView) => {
    setType(l?.licenseType ?? LICENSE_TYPES.find((t) => !licenses.some((x) => x.licenseType === t)) ?? "cna");
    setNumber(l?.licenseNumber ?? "");
    setExpires(l ? new Date(l.expiresOn).toISOString().slice(0, 10) : "");
    setAdding(true);
  };

  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <h2 className={styles.title}>🪪 Professional Licenses</h2>
        {!adding && (
          <Button variant="link" size="sm" onClick={() => startEdit()}>
            + Add
          </Button>
        )}
      </div>
      <p className={styles.text}>
        Have a CNA, LPN, RN or Security (Class D) license? Add it to unlock licensed shifts. We check it against
        Florida's public license records.
      </p>

      {licenses.length > 0 && (
        <ul className={styles.list}>
          {licenses.map((l) => (
            <li key={l.id} className={styles.item}>
              <div className={styles.itemMain}>
                <p className={styles.itemTitle}>{LICENSE_INFO[l.licenseType]?.label ?? l.licenseType}</p>
                <p className={styles.itemMeta}>
                  #{l.licenseNumber} · {l.licenseState} · Expires {formatExpiry(l.expiresOn)}
                </p>
                {l.status === "rejected" && l.reviewNote && <p className={styles.note}>{l.reviewNote}</p>}
              </div>
              <div className={styles.itemSide}>
                <StatusBadge license={l} />
                <div className={styles.itemActions}>
                  <Button variant="link" size="sm" onClick={() => startEdit(l)}>
                    {l.status === "rejected" || isExpired(l.expiresOn) ? "Update" : "Edit"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Remove license"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate({ licenseType: l.licenseType })}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <div className={styles.form}>
          <div className={styles.field}>
            <span className={styles.label}>License type</span>
            <Select value={type} onValueChange={(v) => setType(v as LicenseType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LICENSE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {LICENSE_INFO[t].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>License number</span>
              <Input placeholder={type === "security_d" ? "D1234567" : "CNA123456"} value={number} onChange={(e) => setNumber(e.target.value)} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Expires</span>
              <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
            </label>
          </div>
          <p className={styles.hint}>Use the exact number and name on your Florida license. Changes are re-checked before you can claim.</p>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button
              disabled={save.isPending || !number.trim() || !expires}
              onClick={() =>
                save.mutate({ licenseType: type, licenseNumber: number, expiresOn: expires }, { onSuccess: () => setAdding(false) })
              }
            >
              {save.isPending ? (
                <>
                  <Spinner size="sm" /> Saving…
                </>
              ) : (
                "Submit for verification"
              )}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}