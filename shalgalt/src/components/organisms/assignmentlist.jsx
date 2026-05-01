import AssignmentItem from "../molecules/assigmenetitem";

export default function AssignmentList({ items }) {
  return (
    <div>
      {items.map(a => (
        <AssignmentItem key={a.id} item={a} />
      ))}
    </div>
  );
}