import CourseCard from "../molecules/coursecard";

export default function CourseList({ courses }) {
  return (
    <div className="grid gap-3">
      {courses.map(c => (
        <CourseCard key={c.id} course={c} />
      ))}
    </div>
  );
}