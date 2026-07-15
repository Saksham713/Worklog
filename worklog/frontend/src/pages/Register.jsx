import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("STUDENT");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    internshipStart: "",
    internshipEnd: "",
    totalWeeks: "",
  });
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await register({ ...form, role });
      navigate(user.role === "FACULTY" ? "/faculty" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account.");
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-surface px-6 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="grid h-11 w-11 mx-auto place-items-center rounded-2xl bg-brand-600 text-lg font-bold text-white">
            W
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">Create your account</h1>
          <p className="text-sm text-ink-soft mt-1">Set up WorkLog for your internship diary.</p>
        </div>

        <Card>
          <div className="flex mb-5 rounded-xl bg-surface p-1">
            {["STUDENT", "FACULTY"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                  role === r ? "bg-white shadow-soft text-brand-600" : "text-ink-soft"
                }`}
              >
                {r === "STUDENT" ? "I'm a student" : "I'm faculty"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Full name" required value={form.name} onChange={update("name")} />
            <Input label="Email" type="email" required value={form.email} onChange={update("email")} />
            <Input
              label="Password"
              type="password"
              required
              hint="At least 6 characters"
              value={form.password}
              onChange={update("password")}
            />

            {role === "STUDENT" && (
              <>
                <Input label="Internship company" value={form.company} onChange={update("company")} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Start date" type="date" value={form.internshipStart} onChange={update("internshipStart")} />
                  <Input label="End date" type="date" value={form.internshipEnd} onChange={update("internshipEnd")} />
                </div>
                <Input
                  label="Total weeks"
                  type="number"
                  min="1"
                  value={form.totalWeeks}
                  onChange={update("totalWeeks")}
                />
              </>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" loading={loading} className="w-full mt-1">
              Create account
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-ink-soft mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-brand-600 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
