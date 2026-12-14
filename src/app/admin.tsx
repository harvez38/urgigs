import Page from "../floot/pages/admin";
import layouts from "../floot/pages/admin.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
