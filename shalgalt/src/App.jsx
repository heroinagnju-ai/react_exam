import Router from "./app/router";
import { AuthProvider } from "./app/store";

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}