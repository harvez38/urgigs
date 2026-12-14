import Page from "../floot/pages/login";
import layouts from "../floot/pages/login.pageLayout";
import { FlootPage } from "../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
