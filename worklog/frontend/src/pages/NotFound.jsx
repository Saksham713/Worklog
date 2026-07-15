import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center bg-surface px-6">
      <div className="text-center">
        <p className="font-display text-6xl font-bold text-brand-600">404</p>
        <h1 className="mt-3 text-xl font-semibold text-ink">Page not found</h1>
        <p className="mt-1 text-sm text-ink-soft">The page you're looking for doesn't exist.</p>
        <Link to="/">
          <Button className="mt-6">Go home</Button>
        </Link>
      </div>
    </div>
  );
}
