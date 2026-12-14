import "../floot/base.css";
import { useEffect, useState } from "react";
import { Slot } from "expo-router";
import { GlobalContextProviders } from "../floot/components/_globalContextProviders";

// The Floot app was built to run in the browser only, so its providers
// (theme, auth, toasts) start once the page has loaded.
export default function RootLayout() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <Slot />;
  return (
    <GlobalContextProviders>
      <Slot />
    </GlobalContextProviders>
  );
}
