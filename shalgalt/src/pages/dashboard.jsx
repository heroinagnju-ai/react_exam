import { useMemo } from "react";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";
import { useFetch } from "../hooks/usefetch";
import { hasId, sameId } from "../utils/id";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: courses } = useFetch("/courses");
  const { data: grades } = useFetch("/grades");
  const { data: users } = useFetch("/users");

  const stats = useMemo(() => {
    const myCourses =
      user?.role === "teacher"
        ? courses.filter((course) => sameId(course.teacherId, user.id))
        : courses.filter((course) => hasId(course.enrolledStudents, user?.id));
    return [
      { label: "Хичээл", value: user?.role === "admin" ? courses.length : myCourses.length },
      { label: "Дүн", value: grades.length },
      { label: "Хэрэглэгч", value: users.length },
    ];
  }, [courses, grades.length, users.length, user]);

  return (
    <DashboardLayout>
      <section className="hero-band">
        <div>
          <p className="eyebrow">{user?.role}</p>
          <h1>Сайн байна уу, {user?.name}</h1>
          <p>Хичээл, даалгавар, дүнгийн урсгалыг нэг дороос удирдана.</p>
        </div>
      </section>
      <section className="stat-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>
    </DashboardLayout>
  );
}
