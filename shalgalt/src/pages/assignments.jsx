import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";
import { useFetch } from "../hooks/usefetch";
import { api } from "../services/api";
import { sameId } from "../utils/id";

const emptyAssignment = { title: "", description: "", dueDate: "", maxScore: 100 };

export default function Assignments() {
  const { id } = useParams();
  const courseId = Number(id);
  const { user } = useAuth();
  const { data: courses } = useFetch(`/courses?id=${id}`);
  const { data: assignments, refetch } = useFetch(`/assignments?courseId=${id}`);
  const { data: submissions, refetch: refetchSubmissions } = useFetch("/submissions");
  const [form, setForm] = useState(emptyAssignment);
  const [submissionText, setSubmissionText] = useState({});
  const course = courses[0];

  const mySubmissions = useMemo(
    () => submissions.filter((item) => sameId(item.studentId, user.id)),
    [submissions, user.id]
  );

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const addAssignment = async (event) => {
    event.preventDefault();
    await api.post("/assignments", {
      ...form,
      courseId,
      maxScore: Number(form.maxScore),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setForm(emptyAssignment);
    refetch();
  };

  const removeAssignment = async (assignmentId) => {
    await api.delete(`/assignments/${assignmentId}`);
    refetch();
  };

  const submitAssignment = async (assignmentId) => {
    const existing = mySubmissions.find((item) => sameId(item.assignmentId, assignmentId));
    const payload = {
      assignmentId,
      studentId: user.id,
      content: submissionText[assignmentId] || "",
      submittedAt: new Date().toISOString().slice(0, 10),
      status: "submitted",
    };
    if (existing) await api.patch(`/submissions/${existing.id}`, payload);
    else await api.post("/submissions", payload);
    setSubmissionText((current) => ({ ...current, [assignmentId]: "" }));
    refetchSubmissions();
  };

  return (
    <DashboardLayout>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{course?.title}</p>
          <h1>Даалгавар</h1>
        </div>
      </div>

      {user.role === "teacher" && (
        <form className="form-grid" onSubmit={addAssignment}>
          <input required name="title" placeholder="Даалгаврын нэр" value={form.title} onChange={handleChange} />
          <input required type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          <input required type="number" name="maxScore" value={form.maxScore} onChange={handleChange} />
          <textarea required name="description" placeholder="Даалгаврын тайлбар" value={form.description} onChange={handleChange} />
          <button className="button primary">Даалгавар нэмэх</button>
        </form>
      )}

      <section className="course-grid">
        {assignments.map((assignment) => {
          const submitted = mySubmissions.find((item) => sameId(item.assignmentId, assignment.id));
          return (
            <article className="card" key={assignment.id}>
              <div className="card-head">
                <span className="badge">Оноо: {assignment.maxScore}</span>
                <span className="badge light">Дуусах: {assignment.dueDate}</span>
              </div>
              <h2>{assignment.title}</h2>
              <p>{assignment.description}</p>
              {user.role === "student" && (
                <div className="stack">
                  {submitted && <p className="success">Илгээсэн: {submitted.content}</p>}
                  <textarea
                    placeholder="GitHub холбоос эсвэл хариултаа бичнэ үү"
                    value={submissionText[assignment.id] || ""}
                    onChange={(event) =>
                      setSubmissionText((current) => ({ ...current, [assignment.id]: event.target.value }))
                    }
                  />
                  <button className="button primary" onClick={() => submitAssignment(assignment.id)}>
                    {submitted ? "Илгээлт засах" : "Илгээх"}
                  </button>
                </div>
              )}
              {user.role === "teacher" && (
                <button className="button danger" onClick={() => removeAssignment(assignment.id)}>Устгах</button>
              )}
            </article>
          );
        })}
      </section>
    </DashboardLayout>
  );
}
