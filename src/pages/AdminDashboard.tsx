import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  type QueryDocumentSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { type SubmitEvent, useEffect, useState } from "react";
import { adminEmail, auth, db, sendEmailVerification } from "../lib/firebase";
import "./AdminDashboard.css";

const statusLabels = {
  new: "Novo",
  contacted: "Contactado",
  closed: "Concluído",
};

const serviceLabels: Record<string, string> = {
  "limpeza-terreno": "Limpeza de terreno",
  "remocao-pedras": "Remoção de pedras",
  nivelamento: "Nivelamento do terreno",
  "preparacao-construcao": "Preparação do terreno para construção",
  demolicao: "Demolição",
  outro: "Outro serviço",
};

type QuoteFields = {
  clientType?: string;
  company?: string;
  name: string;
  location: string;
  createdAt?: Timestamp;
  serviceCode: string;
  phone: string;
  email: string;
  plotSize?: string;
  details?: string;
  status: string;
};

type Quote = QuoteFields & { id: string };

// Os documentos não são validados na leitura: o tipo descreve o que o formulário grava, não é uma garantia.
function toQuote(item: QueryDocumentSnapshot): Quote {
  return { id: item.id, ...(item.data() as QuoteFields) };
}

function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [email, setEmail] = useState(adminEmail || "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!user?.emailVerified || user.email?.toLowerCase() !== adminEmail) {
      setQuotes([]);
      return;
    }

    let active = true;
    setBusy(true);
    async function loadQuotes() {
      const expired = await getDocs(
        query(collection(db, "quoteRequests"), where("expiresAt", "<=", Timestamp.now()), limit(500)),
      );
      await Promise.all(expired.docs.map((item) => deleteDoc(item.ref)));
      return getDocs(query(collection(db, "quoteRequests"), orderBy("createdAt", "desc"), limit(100)));
    }

    loadQuotes()
      .then((snapshot) => {
        if (active) setQuotes(snapshot.docs.map(toQuote));
      })
      .catch((error) => {
        console.error("Could not load quote requests", error);
        if (active)
          setMessage("Não foi possível carregar os pedidos. Confirme se a conta tem acesso de administrador.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await credential.user.reload();
      if (credential.user.email?.toLowerCase() !== adminEmail) {
        await signOut(auth);
        throw new Error("Esta conta não está autorizada para o painel.");
      }
      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        setMessage("Enviámos um novo link de confirmação. Verifique a caixa de entrada e confirme o e-mail.");
      }
      setPassword("");
    } catch (error) {
      console.error("Admin sign-in failed", error);
      setMessage((error instanceof Error && error.message) || "Não foi possível iniciar sessão.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordReset() {
    if (!email.trim()) {
      setMessage("Indique primeiro o seu e-mail.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage("Se a conta existir, receberá um link para redefinir a palavra-passe.");
    } catch (error) {
      console.error("Password reset failed", error);
      setMessage("Não foi possível enviar o link de recuperação.");
    }
  }

  async function updateStatus(quote: Quote, status: string) {
    try {
      await updateDoc(doc(db, "quoteRequests", quote.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setQuotes((current) => current.map((item) => (item.id === quote.id ? { ...item, status } : item)));
    } catch (error) {
      console.error("Could not update quote request", error);
      setMessage("Não foi possível atualizar o estado do pedido.");
    }
  }

  async function removeQuote(quote: Quote) {
    if (!window.confirm(`Apagar o pedido de ${quote.name}? Esta ação não pode ser desfeita.`)) return;
    try {
      await deleteDoc(doc(db, "quoteRequests", quote.id));
      setQuotes((current) => current.filter((item) => item.id !== quote.id));
    } catch (error) {
      console.error("Could not delete quote request", error);
      setMessage("Não foi possível apagar o pedido.");
    }
  }

  if (!user?.emailVerified || user.email?.toLowerCase() !== adminEmail) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <a className="admin-back-link" href="/">
            ← Voltar ao site
          </a>
          <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
          <h1>Painel de pedidos</h1>
          <p className="admin-intro">Entre com a conta autorizada para consultar pedidos de orçamento.</p>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label>
              E-mail
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Palavra-passe
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>
            <button type="submit" disabled={busy}>
              {busy ? "A validar..." : "Iniciar sessão"}
            </button>
          </form>
          <div className="admin-account-actions">
            <button type="button" onClick={handlePasswordReset}>
              Recuperar palavra-passe
            </button>
          </div>
          {message && (
            <p className="admin-message" role="status">
              {message}
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-dashboard">
        <header className="admin-dashboard-header">
          <div>
            <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
            <h1>Pedidos de orçamento</h1>
            <p>{user.email}</p>
          </div>
          <div className="admin-header-actions">
            <a href="/">Voltar ao site</a>
            <button type="button" onClick={() => signOut(auth)}>
              Terminar sessão
            </button>
          </div>
        </header>
        {message && (
          <p className="admin-message" role="status">
            {message}
          </p>
        )}
        {busy && <p role="status">A carregar pedidos...</p>}
        {!busy && quotes.length === 0 && <p className="admin-empty">Ainda não há pedidos registados.</p>}
        <div className="admin-quote-list">
          {quotes.map((quote) => (
            <article className="admin-quote-card" key={quote.id}>
              <div className="admin-quote-heading">
                <div>
                  <h2>{quote.name}</h2>
                  <p>
                    {quote.clientType === "empresa" ? quote.company : "Particular"} · {quote.location}
                  </p>
                </div>
                <time>{quote.createdAt?.toDate?.().toLocaleString("pt-PT") || "Data indisponível"}</time>
              </div>
              <dl className="admin-quote-details">
                <div>
                  <dt>Serviço</dt>
                  <dd>{serviceLabels[quote.serviceCode] || quote.serviceCode}</dd>
                </div>
                <div>
                  <dt>Telefone</dt>
                  <dd>{quote.phone}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>{quote.email}</dd>
                </div>
                <div>
                  <dt>Área</dt>
                  <dd>{quote.plotSize || "Não indicada"}</dd>
                </div>
                <div className="admin-details-wide">
                  <dt>Detalhes</dt>
                  <dd>{quote.details || "Não indicados"}</dd>
                </div>
              </dl>
              <div className="admin-quote-actions">
                <label>
                  Estado
                  <select value={quote.status} onChange={(event) => updateStatus(quote, event.target.value)}>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option value={value} key={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <a
                  href={`https://wa.me/${quote.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${quote.name}, recebemos o seu pedido de orçamento para ${serviceLabels[quote.serviceCode] || quote.serviceCode}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Contactar por WhatsApp
                </a>
                <button type="button" onClick={() => removeQuote(quote)}>
                  Apagar pedido
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default AdminDashboard;
