import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../components/common/PageMeta";
import { adminClearChat, adminDeleteReport, adminGetUser, adminPatchUser } from "../lib/adminApi";

export default function AdminUserDetails() {
  const { userId = "" } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const d = await adminGetUser(userId);
      setData(d);
    } catch (e: any) {
      setError(e?.message || "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [userId]);

  const saveProfile = async () => {
    try {
      setSaving(true);
      await adminPatchUser(userId, {
        first_name: data?.user?.first_name || "",
        last_name: data?.user?.last_name || "",
        role: data?.user?.role || "user",
      });
      await load();
    } catch (e: any) {
      setError(e?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const clearChat = async () => {
    if (!window.confirm("Clear all chat history for this user?")) return;
    await adminClearChat(userId);
    await load();
  };

  const deleteReport = async (docId: string) => {
    if (!window.confirm("Delete this report?")) return;
    await adminDeleteReport(userId, docId);
    await load();
  };

  return (
    <>
      <PageMeta title="Admin - User Details" description="Manage user details, chat and reports" />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800 dark:text-white/90">User Details</h1>
          <button onClick={() => navigate("/users")} className="rounded-lg border px-3 py-2 text-sm">
            Back to users
          </button>
        </div>

        {error && <div className="rounded-lg border border-red-300 p-3 text-red-600">{error}</div>}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <>
            <section className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <h2 className="mb-3 font-medium">Profile</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  className="rounded-lg border px-3 py-2"
                  value={data?.user?.first_name || ""}
                  onChange={(e) => setData((p: any) => ({ ...p, user: { ...p.user, first_name: e.target.value } }))}
                  placeholder="First name"
                />
                <input
                  className="rounded-lg border px-3 py-2"
                  value={data?.user?.last_name || ""}
                  onChange={(e) => setData((p: any) => ({ ...p, user: { ...p.user, last_name: e.target.value } }))}
                  placeholder="Last name"
                />
                <select
                  className="rounded-lg border px-3 py-2"
                  value={data?.user?.role || "user"}
                  onChange={(e) => setData((p: any) => ({ ...p, user: { ...p.user, role: e.target.value } }))}
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="mt-3 text-sm text-gray-500">{data?.user?.email}</div>
              <button onClick={saveProfile} disabled={saving} className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-white">
                {saving ? "Saving..." : "Save profile"}
              </button>
            </section>

            <section className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-medium">Reports ({data?.reports?.length || 0})</h2>
              </div>
              <div className="space-y-2">
                {(data?.reports || []).map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border px-3 py-2">
                    <div>
                      <div className="font-medium">{r.filename || "Untitled"}</div>
                      <div className="text-xs text-gray-500">{r.profile_id || "self"}</div>
                    </div>
                    <button onClick={() => deleteReport(r.id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-medium">Chat History ({data?.chat_history?.length || 0})</h2>
                <button onClick={clearChat} className="rounded-lg border border-red-300 px-3 py-2 text-red-600">
                  Clear all chat
                </button>
              </div>
              <div className="max-h-96 space-y-2 overflow-auto rounded-lg border p-3">
                {(data?.chat_history || []).map((m: any) => (
                  <div key={m.id || `${m.timestamp}`} className="rounded-lg bg-gray-50 p-2 dark:bg-gray-900/60">
                    <div className="mb-1 text-xs uppercase text-gray-500">{m.role || "unknown"}</div>
                    <div className="text-sm">{m.content || ""}</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
