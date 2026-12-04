import { useEffect, useState } from "react";
import api, { BACKEND_URL } from "../api";

function BrowseItems({ user }) {
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadItems = async () => {
    setLoading(true);

    try {
      const response = await api.get("/items", {
        params: {
          keyword,
          category,
          location,
          item_type: type,
        },
      });

      setItems(response.data);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load items."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [keyword, category, location, type]);

  const submitClaim = async (item) => {
    const evidence = window.prompt(
      "Describe a private identifying detail proving ownership:"
    );

    if (!evidence?.trim()) return;

    try {
      await api.post("/claims", {
        item_id: item.id,
        evidence: evidence.trim(),
      });

      alert("Your ownership claim was submitted.");
    } catch (error) {
      alert(
        error.response?.data?.message || "Could not submit your claim."
      );
    }
  };

  return (
    <section className="page-container">
      <h1>Browse Lost and Found Items</h1>
      <p>Search for items reported around UCU campus.</p>

      <div className="filters">
        <input
          placeholder="Search item..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="lost">Lost items</option>
          <option value="found">Found items</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Documents">Documents</option>
          <option value="Clothing">Clothing</option>
          <option value="Keys">Keys</option>
          <option value="Bags">Bags</option>
          <option value="Other">Other</option>
        </select>

        <input
          placeholder="Campus location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      {loading && <p>Loading items...</p>}
      {message && <p className="error-message">{message}</p>}

      {!loading && items.length === 0 && (
        <p>No matching items found.</p>
      )}

      <div className="items-grid">
        {items.map((item) => (
          <article className="item-card" key={item.id}>
            {item.photo_path && (
              <img
                src={`${BACKEND_URL}/${item.photo_path}`}
                alt={item.title}
              />
            )}

            <span
              className={
                item.item_type === "lost" ? "lost-label" : "found-label"
              }
            >
              {item.item_type.toUpperCase()}
            </span>

            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <p>
              <strong>Category:</strong> {item.category}
            </p>
            <p>
              <strong>Location:</strong> {item.location}
            </p>
            <p>
              <strong>Date:</strong>{" "}
              {String(item.item_date).slice(0, 10)}
            </p>
            <p>
              <strong>Reported by:</strong> {item.reporter}
            </p>
            <p>
              <strong>Status:</strong> {item.status}
            </p>

            {user &&
              item.item_type === "found" &&
              item.status === "open" &&
              item.user_id !== user.id && (
                <button onClick={() => submitClaim(item)}>
                  Claim Item
                </button>
              )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default BrowseItems;