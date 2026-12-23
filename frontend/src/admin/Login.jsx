import { useState } from "react";
import { Link } from "react-router-dom";
import { Notice } from "../components/States.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { email, password } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-studio p-4">
      <div className="w-full max-w-sm bg-white p-7 sm:p-9">
        <img
          src="/logo.svg"
          alt="Phoenix Mouldings"
          width="440"
          height="409"
          className="mx-auto w-64 h-auto"
        />
        <h1 className="mt-6 mb-5 text-2xl">Admin sign in</h1>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              className="field"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field"
            />
          </div>
          {error && <Notice>{error}</Notice>}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Signing in" : "Sign in"}
          </button>
        </form>
        <Link to="/" className="link mt-6 inline-block">
          Back to website
        </Link>
      </div>
    </main>
  );
}
