import { useEffect, useState } from "react";
import api from "../api";

function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [itemResponse, claimResponse] = await Promise.all([
        api.get("/admin/items"),
        api.get("/admin/claims"),
      ]);

      setItems(itemResponse.data);
      setClaims(claimResponse.data);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to load administrator dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const reviewClaim = async (id, decision) => {
    const reason = window.prompt(
      "Enter the reason or collection instructions:"
    );

    if (!reason?.trim()) return;

    try {
      await api.patch(`/admin/claims/${id}/review`, {
        status: decision,
        admin_response: reason.trim(),
      });

      alert("Claim review recorded.");
      loadDashboard();
    } catch (error) {
      alert(error.response?.data?.message || "Claim review failed.");
    }
  };

  const confirmReturn = async (id) => {
    const confirmed = window.confirm(
      "Has the item actually been collected?"
    );

    if (!confirmed) return;

    try {
      await api.patch(`/admin/items/${id}/return`);

      alert("Item marked as returned.");
      loadDashboard();
    } catch (error) {
      alert(error.response?.data?.message || "Could not confirm return.");
    }
  };

  if (loading) return <p>Loading administration...</p>;

  return (
    <section className="page-container">
      <h1>Administrator Dashboard</h1>
      <p>Manage campus lost and found reports.</p>

      {message && <p className="error-message">{message}</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <h2>{items.length}</h2>
          <p>Total reports</p>
        </div>

        <div className="stat-card">
          <h2>{claims.length}</h2>
          <p>Total claims</p>
        </div>

        <div className="stat-card">
          <h2>{items.filter((i) => i.status === "open").length}</h2>
          <p>Open reports</p>
        </div>
      </div>

      <h2>All Item Reports</h2>

      {items.map((item) => (
        <article className="admin-card" key={item.id}>
          <h3>{item.title}</h3>
          <p>Type: {item.item_type}</p>
          <p>Reporter: {item.reporter}</p>
          <p>Location: {item.location}</p>
          <p>Status: {item.status}</p>

          {item.item_type === "found" && item.status === "open" && (
            <button onClick={() => confirmReturn(item.id)}>
              Confirm Item Returned
            </button>
          )}
        </article>
      ))}

      <h2>Ownership Claims</h2>

      {claims.map((claim) => (
        <article className="admin-card" key={claim.id}>
          <h3>{claim.item_title}</h3>
          <p>Claimant: {claim.claimant}</p>
          <p>Evidence: {claim.evidence}</p>
          <p>Status: {claim.status}</p>

          {claim.admin_response && (
            <p>Your response: {claim.admin_response}</p>
          )}

          {claim.status === "pending" && (
            <div className="action-buttons">
              <button onClick={() => reviewClaim(claim.id, "approved")}>
                Approve
              </button>

              <button
                className="danger-button"
                onClick={() => reviewClaim(claim.id, "rejected")}
              >
                Reject
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}

export default AdminDashboard;