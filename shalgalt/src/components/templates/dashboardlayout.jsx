import { useAuth } from "../../hooks/useauth";
import { NavLink, useNavigate } from "react-router-dom";

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = [
    { to: "/dashboard", label: "Нүүр", roles: ["teacher", "student", "admin"] },
    { to: "/courses", label: "Хичээл", roles: ["teacher", "student"] },
    { to: "/grades", label: "Дүн", roles: ["teacher", "student"] },
    { to: "/admin/users", label: "Хэрэглэгч", roles: ["admin"] },
    { to: "/profile", label: "Профайл", roles: ["teacher", "student", "admin"] },
  ].filter((link) => link.roles.includes(user?.role));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <strong className="brand">LMS</strong>
          <span className="muted">Сургалтын Менежмент Систем</span>
        </div>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-chip">
          <span>{user?.name}</span>
          <small>{user?.role}</small>
          <button className="button ghost" onClick={handleLogout}>Гарах</button>
        </div>
      </header>

      <main className="page">{children}</main>
    </div>
  );
}
