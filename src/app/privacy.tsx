import Page from "../floot/pages/privacy";
import layouts from "../floot/pages/privacy.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
