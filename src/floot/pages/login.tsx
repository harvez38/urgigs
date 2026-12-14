import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { homePathFor } from "../helpers/homePathFor";
import { Logo } from "../components/Logo";
import { PasswordLoginForm } from "../components/PasswordLoginForm";
import { PasswordRegisterForm } from "../components/PasswordRegisterForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authState } = useAuth();
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "register" ? "register" : "login";
  const role = params.get("role") === "business" ? "business" : "worker";

  if (authState.type === "authenticated") return <Navigate to={homePathFor(authState.user)} replace />;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>{mode === "register" ? "Create account" : "Sign in"} · UrGigs</title>
      </Helmet>
      <div className={styles.inner}>
        <Link to="/" className={styles.back}>
          <ArrowLeft size={16} /> Back
        </Link>
        <Logo size="md" className={styles.logo} />

        <Tabs
          value={mode}
          onValueChange={(v) => {
            const next = new URLSearchParams(params);
            next.set("mode", v);
            setParams(next, { replace: true });
          }}
        >
          <TabsList className={styles.tabs}>
            <TabsTrigger value="login">Sign in</TabsTrigger>
            <TabsTrigger value="register">Create account</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className={styles.panel}>
            <p className={styles.lede}>Welcome back. Enter your details to continue.</p>
            <PasswordLoginForm />
          </TabsContent>
          <TabsContent value="register" className={styles.panel}>
            <p className={styles.lede}>Join UrGigs in under a minute.</p>
            <PasswordRegisterForm key={role} defaultAccountType={role} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}