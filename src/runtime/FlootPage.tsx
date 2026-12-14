import React, { useEffect, useState } from "react";

type Wrapper = React.ComponentType<{ children: React.ReactNode }>;

/**
 * Renders a page the way Floot did: wrapped in its pageLayout components
 * (outermost first). Pages render in the browser only, as they did on Floot.
 */
export function FlootPage({ page: Page, layouts = [] }: { page: React.ComponentType; layouts?: Wrapper[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return layouts.reduceRight<React.ReactNode>((child, Layout) => <Layout>{child}</Layout>, <Page />);
}
