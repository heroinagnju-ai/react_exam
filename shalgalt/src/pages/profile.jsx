import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";

export default function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <section className="detail-band">
        <p className="eyebrow">Profile</p>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <div className="card-head">
          <span className="badge">{user.role}</span>
          <span className="badge light">{user.isActive ? "active" : "inactive"}</span>
        </div>
      </section>
    </DashboardLayout>
  );
}
