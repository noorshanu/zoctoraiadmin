import { Navigate } from "react-router";
import { isAdminLoggedIn } from "../../lib/adminAuth";

type Props = { children: React.ReactNode };

export default function RequireAdmin({ children }: Props) {
  if (!isAdminLoggedIn()) {
    return <Navigate to="/signin" replace />;
  }
  return <>{children}</>;
}
