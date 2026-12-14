import Page from "../../floot/pages/employer.post";
import layouts from "../../floot/pages/employer.post.pageLayout";
import { FlootPage } from "../../runtime/FlootPage";

export default function Route() {
  return <FlootPage page={Page} layouts={layouts} />;
}
