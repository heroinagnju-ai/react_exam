import { useMemo, useState } from "react";
import DashboardLayout from "../components/templates/dashboardlayout";
import { useFetch } from "../hooks/usefetch";
import { api } from "../services/api";

export default function AdminUsers() {
  const { data: users, refetch } = useFetch("/users");
  const { data: courses } = useFetch("/courses");
  const { data: grades } = useFetch("/grades");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");

  const visibleUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesStatus =
        status === "all" || (status === "active" ? user.isActive : !user.isActive);
      const matchesQuery = `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [users, status, query]);

  const updateUser = async (id, payload) => {
    await api.patch(`/users/${id}`, payload);
    refetch();
  };

  const deleteUser = async (id) => {
    await api.delete(`/users/${id}`);
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Хэрэглэгчийн удирдлага</h1>
        </div>
      </div>

      <section className="stat-grid">
        <article className="stat-card"><span>Хэрэглэгч</span><strong>{users.length}</strong></article>
        <article className="stat-card"><span>Хичээл</span><strong>{courses.length}</strong></article>
        <article className="stat-card"><span>Дүн</span><strong>{grades.length}</strong></article>
      </section>

      <div className="toolbar">
        <input placeholder="Нэр, имэйл, роль хайх" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">Бүх төлөв</option>
          <option value="active">Идэвхтэй</option>
          <option value="inactive">Идэвхгүй</option>
        </select>
      </div>

      <section className="list">
        {visibleUsers.map((user) => (
          <div className="row" key={user.id}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <select value={user.role} onChange={(event) => updateUser(user.id, { role: event.target.value })}>
              <option value="student">student</option>
              <option value="teacher">teacher</option>
              <option value="admin">admin</option>
            </select>
            <button className="button ghost" onClick={() => updateUser(user.id, { isActive: !user.isActive })}>
              {user.isActive ? "Идэвхгүй болгох" : "Идэвхжүүлэх"}
            </button>
            <button className="button danger" onClick={() => deleteUser(user.id)}>Устгах</button>
          </div>
        ))}
      </section>
    </DashboardLayout>
  );
}
