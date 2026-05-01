import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";
import { useFetch } from "../hooks/usefetch";
import { api } from "../services/api";
import { hasId } from "../utils/id";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: courses, refetch } = useFetch(`/courses?id=${id}`);
  const { data: users } = useFetch("/users");
  const [message, setMessage] = useState("");
  const course = courses[0];

  const students = useMemo(() => {
    if (!course) return [];
    return users.filter((item) => hasId(course.enrolledStudents, item.id));
  }, [course, users]);

  const enroll = async () => {
    const enrolledStudents = [...new Set([...(course.enrolledStudents || []), user.id])];
    await api.patch(`/courses/${course.id}`, { enrolledStudents });
    setMessage("Хичээлд амжилттай бүртгэгдлээ");
    refetch();
  };

  if (!course) {
    return <DashboardLayout><p>Хичээл олдсонгүй.</p></DashboardLayout>;
  }

  const alreadyEnrolled = hasId(course.enrolledStudents, user.id);

  return (
    <DashboardLayout>
      <section className="detail-band">
        <span className="badge">{course.category}</span>
        <h1>{course.title}</h1>
        <p>{course.description}</p>
        <p className="muted">Багш: {course.teacherName} · Төлөв: {course.status}</p>
        <div className="actions">
          <Link className="button ghost" to={`/courses/${course.id}/assignments`}>Даалгавар харах</Link>
          {user.role === "student" && (
            <button className="button primary" disabled={alreadyEnrolled} onClick={enroll}>
              {alreadyEnrolled ? "Бүртгэгдсэн" : "Бүртгүүлэх"}
            </button>
          )}
        </div>
        {message && <p className="success">{message}</p>}
      </section>

      {user.role === "teacher" && (
        <section>
          <h2>Бүртгэлтэй сурагчид</h2>
          <div className="list">
            {students.map((student) => (
              <div className="row" key={student.id}>
                <span>{student.name}</span>
                <span className="muted">{student.email}</span>
              </div>
            ))}
            {!students.length && <p className="muted">Одоогоор сурагч бүртгэгдээгүй.</p>}
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
