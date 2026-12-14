import Page from "../floot/pages/_index";
import layouts from "../floot/pages/_index.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
