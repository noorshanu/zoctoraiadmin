import { useEffect, useState } from "react";
import { Link } from "react-router";
import PageMeta from "../components/common/PageMeta";
import { adminDeleteUser, adminListUsers } from "../lib/adminApi";

type Row = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
};

export default function AdminUsers() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const r = await adminListUsers();
      setRows((r.users || []) as Row[]);
    } catch (e: any) {
      setError(e?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (userId: string) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await adminDeleteUser(userId);
      await load();
    } catch (e: any) {
      setError(e?.message || "Delete failed");
    }
  };

  return (
    <>
      <PageMeta title="Admin - User Management" description="Manage all users" />
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white/90">User Management</h1>
        {error && <div className="rounded-lg border border-red-300 p-3 text-red-600">{error}</div>}
        {loading ? (
          <p className="text-gray-500">Loading users...</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/60">
                <tr>
                  <th className="px-3 py-2 text-left">Name</th>
                  <th className="px-3 py-2 text-left">Email</th>
                  <th className="px-3 py-2 text-left">Role</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="border-t border-gray-200 dark:border-gray-800">
                    <td className="px-3 py-2">{`${u.first_name || ""} ${u.last_name || ""}`.trim() || "—"}</td>
                    <td className="px-3 py-2">{u.email}</td>
                    <td className="px-3 py-2 capitalize">{u.role || "user"}</td>
                    <td className="px-3 py-2 text-right space-x-2">
                      <Link to={`/users/${u.id}`} className="text-brand-600 hover:underline">
                        View
                      </Link>
                      <button onClick={() => onDelete(u.id)} className="text-red-600 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
