import Page from "../../floot/pages/worker.earnings";
import layouts from "../../floot/pages/worker.earnings.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
