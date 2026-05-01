import { useMemo, useState } from "react";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";
import { useFetch } from "../hooks/usefetch";
import { api } from "../services/api";
import { hasId, sameId } from "../utils/id";

export default function Grades() {
  const { user } = useAuth();
  const { data: grades, refetch } = useFetch("/grades");
  const { data: users } = useFetch("/users");
  const { data: courses } = useFetch("/courses");
  const { data: assignments } = useFetch("/assignments");
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ courseId: "", assignmentId: "", studentId: "", score: "", feedback: "" });

  const visibleGrades = useMemo(() => {
    return grades.filter((grade) => {
      const student = users.find((item) => sameId(item.id, grade.studentId));
      const course = courses.find((item) => sameId(item.id, grade.courseId));
      const allowed = user.role === "student" ? sameId(grade.studentId, user.id) : sameId(grade.teacherId, user.id);
      const matches = `${student?.name || ""} ${course?.title || ""}`.toLowerCase().includes(filter.toLowerCase());
      return allowed && matches;
    });
  }, [grades, users, courses, user, filter]);

  const myCourses = useMemo(
    () => courses.filter((course) => sameId(course.teacherId, user.id)),
    [courses, user.id]
  );

  const enrolledStudents = useMemo(() => {
    const ids = new Set(myCourses.flatMap((course) => course.enrolledStudents || []));
    return users.filter((item) => hasId([...ids], item.id));
  }, [myCourses, users]);

  const saveGrade = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      score: Number(form.score),
      teacherId: user.id,
      gradedAt: new Date().toISOString().slice(0, 10),
    };
    const existing = grades.find(
      (grade) => sameId(grade.assignmentId, payload.assignmentId) && sameId(grade.studentId, payload.studentId)
    );
    if (existing) await api.patch(`/grades/${existing.id}`, payload);
    else await api.post("/grades", payload);
    setForm({ courseId: "", assignmentId: "", studentId: "", score: "", feedback: "" });
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Grades</p>
          <h1>Дүнгийн бүртгэл</h1>
        </div>
      </div>

      <div className="toolbar">
        <input placeholder="Сурагч эсвэл хичээлээр хайх" value={filter} onChange={(event) => setFilter(event.target.value)} />
      </div>

      {user.role === "teacher" && (
        <form className="form-grid" onSubmit={saveGrade}>
          <select required value={form.courseId} onChange={(event) => setForm((current) => ({ ...current, courseId: event.target.value, assignmentId: "" }))}>
            <option value="">Хичээл сонгох</option>
            {myCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
          <select required value={form.assignmentId} onChange={(event) => setForm((current) => ({ ...current, assignmentId: event.target.value }))}>
            <option value="">Даалгавар сонгох</option>
            {assignments.filter((item) => sameId(item.courseId, form.courseId)).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <select required value={form.studentId} onChange={(event) => setForm((current) => ({ ...current, studentId: event.target.value }))}>
            <option value="">Сурагч сонгох</option>
            {enrolledStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
          </select>
          <input required type="number" min="0" max="100" placeholder="Оноо" value={form.score} onChange={(event) => setForm((current) => ({ ...current, score: event.target.value }))} />
          <textarea placeholder="Санал" value={form.feedback} onChange={(event) => setForm((current) => ({ ...current, feedback: event.target.value }))} />
          <button className="button primary">Дүн хадгалах</button>
        </form>
      )}

      <section className="list">
        {visibleGrades.map((grade) => (
          <div className="row" key={grade.id}>
            <strong>{users.find((item) => sameId(item.id, grade.studentId))?.name}</strong>
            <span>{courses.find((item) => sameId(item.id, grade.courseId))?.title}</span>
            <span>{assignments.find((item) => sameId(item.id, grade.assignmentId))?.title}</span>
            <span className="badge">{grade.score} оноо</span>
            <span className="muted">{grade.feedback}</span>
          </div>
        ))}
      </section>
    </DashboardLayout>
  );
}
