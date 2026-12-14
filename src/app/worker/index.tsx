import Page from "../../floot/pages/worker";
import layouts from "../../floot/pages/worker.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
