import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import AdminLogin from "../features/admin/AdminLogin";
import QuoteList from "../features/admin/QuoteList";
import { useLogin } from "../features/admin/useLogin";
import { createAdminQueryClient } from "../features/admin/useQuotes";
import { useSession } from "../features/admin/useSession";
import { isAdmin } from "../lib/auth";
import "./AdminDashboard.css";

function AdminPanel() {
  const user = useSession();
  const [message, setMessage] = useState("");
  const login = useLogin(setMessage);

  if (user === undefined) return <main className="admin-page">A carregar painel...</main>;

  if (!user?.emailVerified || !isAdmin(user)) {
    return <AdminLogin {...login} message={message} />;
  }

  return <QuoteList user={user} message={message} onError={setMessage} />;
}

// O fornecedor fica aqui para o TanStack Query ir só no chunk do painel.
function AdminDashboard() {
  const [queryClient] = useState(createAdminQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <AdminPanel />
    </QueryClientProvider>
  );
}

export default AdminDashboard;
