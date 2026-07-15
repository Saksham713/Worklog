import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === "FACULTY" ? "/faculty" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not log in. Please try again.");
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-surface px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="grid h-11 w-11 mx-auto place-items-center rounded-2xl bg-brand-600 text-lg font-bold text-white">
            W
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">Welcome to WorkLog</h1>
          <p className="text-sm text-ink-soft mt-1">Your internship diary, digitized.</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              required
              placeholder="you@brcm.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" loading={loading} className="w-full mt-1">
              Log in
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-ink-soft mt-6">
          New here?{" "}
          <Link to="/register" className="text-brand-600 font-medium">
            Create an account
          </Link>
        </p>
        <p className="text-center text-xs text-ink-faint mt-3">
          Demo: student@brcm.edu / student123 · faculty@brcm.edu / faculty123
        </p>
      </div>
    </div>
  );
}
