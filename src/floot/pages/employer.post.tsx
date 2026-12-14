import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { PageHeader } from "../components/PageHeader";
import { PostShiftForm } from "../components/PostShiftForm";
import styles from "./employer.post.module.css";

export default function PostShiftPage() {
  const navigate = useNavigate();
  return (
    <>
      <Helmet>
        <title>Post a Shift · UrGigs</title>
      </Helmet>
      <PageHeader title="Post a New Shift" subtitle="Workers nearby get an alert as soon as you publish." />
      <div className={styles.card}>
        <PostShiftForm onPosted={() => navigate("/employer")} />
      </div>
    </>
  );
}