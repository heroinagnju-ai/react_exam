import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useAuth } from "../hooks/useauth";
import { useCourses } from "../hooks/usecourses";
import { sameId } from "../utils/id";

const emptyCourse = { title: "", description: "", category: "frontend", status: "active" };

export default function Courses() {
  const { user } = useAuth();
  const { courses, loading, error, createCourse, updateCourse, deleteCourse } = useCourses();
  const [form, setForm] = useState(emptyCourse);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const visibleCourses = useMemo(() => {
    return courses.filter((course) => {
      const allowed = user.role === "teacher" ? sameId(course.teacherId, user.id) : true;
      const matchesText = `${course.title} ${course.description}`.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "all" || course.category === category;
      return allowed && matchesText && matchesCategory;
    });
  }, [courses, query, category, user]);

  const categories = useMemo(
    () => ["all", ...new Set(courses.map((course) => course.category))],
    [courses]
  );

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (editingId) {
      await updateCourse(editingId, form);
    } else {
      await createCourse({
        ...form,
        teacherId: user.id,
        teacherName: user.name,
        enrolledStudents: [],
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }
    setForm(emptyCourse);
    setEditingId(null);
  };

  const startEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      status: course.status,
    });
  };

  return (
    <DashboardLayout>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Courses</p>
          <h1>Хичээлийн удирдлага</h1>
        </div>
      </div>

      <div className="toolbar">
        <input placeholder="Хичээл хайх" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item} value={item}>{item === "all" ? "Бүх ангилал" : item}</option>)}
        </select>
      </div>

      {user.role === "teacher" && (
        <form className="form-grid" onSubmit={handleSubmit}>
          <input required name="title" placeholder="Хичээлийн нэр" value={form.title} onChange={handleChange} />
          <input required name="category" placeholder="Ангилал" value={form.category} onChange={handleChange} />
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="active">active</option>
            <option value="draft">draft</option>
            <option value="archived">archived</option>
          </select>
          <textarea required name="description" placeholder="Тайлбар" value={form.description} onChange={handleChange} />
          <button className="button primary">{editingId ? "Засах" : "Нэмэх"}</button>
          {editingId && <button type="button" className="button ghost" onClick={() => { setEditingId(null); setForm(emptyCourse); }}>Болих</button>}
        </form>
      )}

      {loading && <p>Уншиж байна...</p>}
      {error && <p className="error">{error}</p>}
      <section className="course-grid">
        {visibleCourses.map((course) => (
          <article className="card" key={course.id}>
            <div className="card-head">
              <span className="badge">{course.category}</span>
              <span className="badge light">{course.status}</span>
            </div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <p className="muted">Багш: {course.teacherName}</p>
            <div className="actions">
              <Link className="button ghost" to={`/courses/${course.id}`}>Дэлгэрэнгүй</Link>
              <Link className="button ghost" to={`/courses/${course.id}/assignments`}>Даалгавар</Link>
              {user.role === "teacher" && (
                <>
                  <button className="button ghost" onClick={() => startEdit(course)}>Засах</button>
                  <button className="button danger" onClick={() => deleteCourse(course.id)}>Устгах</button>
                </>
              )}
            </div>
          </article>
        ))}
      </section>
    </DashboardLayout>
  );
}
