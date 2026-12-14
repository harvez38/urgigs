import "../floot/base.css";
import { Slot } from "expo-router";
import { GlobalContextProviders } from "../floot/components/_globalContextProviders";

export default function RootLayout() {
  return (
    <GlobalContextProviders>
      <Slot />
    </GlobalContextProviders>
  );
}
