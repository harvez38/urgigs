import Page from "../../floot/pages/employer.profile";
import layouts from "../../floot/pages/employer.profile.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
