export default function CourseCard({ course }) {
  return (
    <div className="border p-3">
      <h3>{course.title}</h3>
      <p>{course.description}</p>
    </div>
  );
}