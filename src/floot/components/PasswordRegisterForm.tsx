import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import * as z from "zod";
import { Form, FormControl, FormItem, FormLabel, FormMessage, FormDescription, useForm } from "./Form";
import { Input } from "./Input";
import { PasswordInput } from "./PasswordInput";
import { Button } from "./Button";
import { Spinner } from "./Spinner";
import styles from "./PasswordRegisterForm.module.css";
import { useAuth } from "../helpers/useAuth";
import { homePathFor } from "../helpers/homePathFor";
import { postRegister } from "../endpoints/auth/register_with_password_POST.schema";

// Form-level schema (no cross-field refinements, which the Form helper can't make strict).
// The endpoint schema re-validates everything, including "company name required for employers".
const formSchema = z.object({
  accountType: z.enum(["business", "worker"]),
  displayName: z.string().trim().min(1, "Name is required"),
  companyName: z.string().trim().max(120).optional(),
  email: z.string().email("Enter a valid email"),
  phone: z.string().trim().max(30).optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type RegisterFormData = z.infer<typeof formSchema>;

interface PasswordRegisterFormProps {
  className?: string;
  defaultAccountType?: "business" | "worker";
}

export const PasswordRegisterForm: React.FC<PasswordRegisterFormProps> = ({
  className,
  defaultAccountType = "worker",
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { onLogin } = useAuth();
  const navigate = useNavigate();

  const form = useForm({
    schema: formSchema,
    defaultValues: {
      accountType: defaultAccountType,
      displayName: "",
      companyName: "",
      email: "",
      phone: "",
      password: "",
    },
  });
  const isBusiness = form.values.accountType === "business";

  const set = (key: keyof RegisterFormData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    form.setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (data: RegisterFormData) => {
    setError(null);
    if (data.accountType === "business" && !data.companyName) {
      form.setFieldError("companyName", "Company name is required");
      return;
    }
    setIsLoading(true);
    try {
      const result = await postRegister({
        ...data,
        companyName: data.accountType === "business" ? data.companyName : undefined,
        phone: data.phone || undefined,
      });
      onLogin(result.user);
      navigate(homePathFor(result.user));
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(
        message.toLowerCase().includes("already in use")
          ? "This email is already registered. Please sign in instead."
          : message || "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      {error && <div className={styles.errorMessage}>{error}</div>}
      <form onSubmit={form.handleSubmit(handleSubmit)} className={`${styles.form} ${className || ""}`}>
        <div className={styles.roleToggle} role="radiogroup" aria-label="Account type">
          {(
            [
              ["business", "🏢", "I'm hiring"],
              ["worker", "💼", "I want to work"],
            ] as const
          ).map(([value, icon, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={form.values.accountType === value}
              className={`${styles.roleOption} ${form.values.accountType === value ? styles.roleActive : ""}`}
              onClick={() => form.setValues((prev) => ({ ...prev, accountType: value }))}
            >
              <span className={styles.roleIcon}>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <FormItem name="displayName">
          <FormLabel>Your name</FormLabel>
          <FormControl>
            <Input placeholder="Jordan Lee" value={form.values.displayName} onChange={set("displayName")} />
          </FormControl>
          <FormMessage />
        </FormItem>

        {isBusiness && (
          <FormItem name="companyName">
            <FormLabel>Company name</FormLabel>
            <FormControl>
              <Input placeholder="Blue Bottle Events" value={form.values.companyName ?? ""} onChange={set("companyName")} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}

        <FormItem name="email">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input type="email" autoComplete="email" placeholder="you@email.com" value={form.values.email} onChange={set("email")} />
          </FormControl>
          <FormMessage />
        </FormItem>

        <FormItem name="phone">
          <FormLabel>Mobile number (optional)</FormLabel>
          <FormControl>
            <Input type="tel" autoComplete="tel" placeholder="+1 555 0101" value={form.values.phone ?? ""} onChange={set("phone")} />
          </FormControl>
          <FormDescription>For shift alerts by text</FormDescription>
          <FormMessage />
        </FormItem>

        <FormItem name="password">
          <FormLabel>Password</FormLabel>
          <FormControl>
            <PasswordInput autoComplete="new-password" placeholder="••••••••" value={form.values.password} onChange={set("password")} />
          </FormControl>
          <FormDescription>At least 8 characters</FormDescription>
          <FormMessage />
        </FormItem>

        <Button type="submit" disabled={isLoading} className={styles.submitButton}>
          {isLoading ? (
            <>
              <Spinner size="sm" /> Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
        <p className={styles.legal}>
          By creating an account you agree to the <Link to="/terms" target="_blank">Terms of Service</Link> and{" "}
          <Link to="/privacy" target="_blank">Privacy Policy</Link>.
        </p>
      </form>
    </Form>
  );
};