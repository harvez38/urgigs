import Page from "../../floot/pages/employer.discover";
import layouts from "../../floot/pages/employer.discover.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
