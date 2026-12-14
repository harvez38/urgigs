import Page from "../floot/pages/guide";
import layouts from "../floot/pages/guide.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
