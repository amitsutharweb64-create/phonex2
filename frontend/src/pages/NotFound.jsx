import { Link } from "react-router-dom";
import { EmptyState } from "../components/States.jsx";

export default function NotFound() {
  return (
    <>
      <title>Page not found | Phoenix Mouldings</title>
      <EmptyState title="This page does not exist">
        <Link to="/" className="btn btn-primary">
          Go to the home page
        </Link>
      </EmptyState>
    </>
  );
}
