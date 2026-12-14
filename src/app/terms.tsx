import Page from "../floot/pages/terms";
import layouts from "../floot/pages/terms.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
