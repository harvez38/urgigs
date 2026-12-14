import Page from "../../floot/pages/worker.profile";
import layouts from "../../floot/pages/worker.profile.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
