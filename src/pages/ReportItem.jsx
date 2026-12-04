import { useState } from "react";
import api from "../api";

const CATEGORIES = ["Electronics", "Documents", "Clothing", "Keys", "Bags", "Other"];
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

const emptyForm = {
  item_type: "lost",
  title: "",
  category: "",
  description: "",
  private_details: "",
  item_date: "",
  location: "",
};

function ReportItem({ onComplete }) {
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setErrors((prev) => ({ ...prev, photo: "" }));

    if (!file) {
      setPhoto(null);
      return;
    }

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        photo: "Choose a JPG, PNG, or WebP image.",
      }));
      setPhoto(null);
      e.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((prev) => ({
        ...prev,
        photo: "The photo is larger than 5 MB. Choose a smaller image.",
      }));
      setPhoto(null);
      e.target.value = "";
      return;
    }

    setPhoto(file);
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Enter a title, for example Black Laptop Bag.";
    } else if (form.title.trim().length > 120) {
      newErrors.title = "The title must be 120 characters or fewer.";
    }

    if (!form.category) {
      newErrors.category = "Choose a category.";
    }

    if (!form.description.trim()) {
      newErrors.description =
        "Describe the item. Do not include secret ownership details here.";
    }

    if (!form.item_date) {
      newErrors.item_date = "Choose the date the item was lost or found.";
    } else if (new Date(form.item_date) > new Date()) {
      newErrors.item_date = "The date cannot be in the future.";
    }

    if (!form.location.trim()) {
      newErrors.location = "Enter the campus location, for example Hamu Mukasa Library.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    const newErrors = validate();
    setErrors((prev) => ({ ...prev, ...newErrors }));

    if (Object.keys(newErrors).length > 0 || errors.photo) {
      setMessage("Please correct the highlighted fields and try again.");
      return;
    }

    // Send as multipart so the optional photo can be attached
    const data = new FormData();
    data.append("item_type", form.item_type);
    data.append("title", form.title.trim());
    data.append("category", form.category);
    data.append("description", form.description.trim());
    data.append("item_date", form.item_date);
    data.append("location", form.location.trim());

    // Only found items have private details
    if (form.item_type === "found" && form.private_details.trim()) {
      data.append("private_details", form.private_details.trim());
    }

    if (photo) {
      data.append("photo", photo);
    }

    setLoading(true);

    try {
      const response = await api.post("/items", data, {
        // Let the browser set the multipart boundary
        headers: { "Content-Type": undefined },
      });

      setSuccess(true);
      setMessage(response.data.message);
      setForm(emptyForm);
      setPhoto(null);
      setErrors({});

      if (onComplete) onComplete();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Connection failed. Check that the backend is running, then try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isFound = form.item_type === "found";

  return (
    <section className="page-container">
      <div className="form-card">
        <h1>Report an Item</h1>
        <p>Provide accurate information about the item.</p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="item_type">Report Type</label>
          <select
            id="item_type"
            name="item_type"
            value={form.item_type}
            onChange={handleChange}
          >
            <option value="lost">Lost Item</option>
            <option value="found">Found Item</option>
          </select>

          <label htmlFor="title">Item Title</label>
          <input
            id="title"
            name="title"
            placeholder="Example: Black Laptop Bag"
            value={form.title}
            onChange={handleChange}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
          {errors.title && (
            <p id="title-error" className="error-message">{errors.title}</p>
          )}

          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "category-error" : undefined}
          >
            <option value="">Select category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && (
            <p id="category-error" className="error-message">{errors.category}</p>
          )}

          <label htmlFor="description">Public Description</label>
          <textarea
            id="description"
            name="description"
            placeholder="Describe the item without revealing secret ownership details."
            value={form.description}
            onChange={handleChange}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "description-error" : undefined}
          />
          {errors.description && (
            <p id="description-error" className="error-message">{errors.description}</p>
          )}

          <label htmlFor="photo">Photo (optional)</label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            aria-describedby="photo-help photo-error"
          />
          <small id="photo-help">
            Do not show private identifying details in the photo. JPG, PNG, or WebP, up to 5 MB.
          </small>
          {errors.photo && (
            <p id="photo-error" className="error-message">{errors.photo}</p>
          )}

          {isFound && (
            <>
              <label htmlFor="private_details">Private Identifying Details</label>
              <textarea
                id="private_details"
                name="private_details"
                placeholder="Record details known only to the finder and administrator."
                value={form.private_details}
                onChange={handleChange}
              />
              <small>
                Keep these details private. They are never shown in public listings.
              </small>
            </>
          )}

          <label htmlFor="item_date">Date</label>
          <input
            id="item_date"
            type="date"
            name="item_date"
            value={form.item_date}
            onChange={handleChange}
            aria-invalid={Boolean(errors.item_date)}
            aria-describedby={errors.item_date ? "date-error" : undefined}
          />
          {errors.item_date && (
            <p id="date-error" className="error-message">{errors.item_date}</p>
          )}

          <label htmlFor="location">Campus Location</label>
          <input
            id="location"
            name="location"
            placeholder="Example: Hamu Mukasa Library"
            value={form.location}
            onChange={handleChange}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? "location-error" : undefined}
          />
          {errors.location && (
            <p id="location-error" className="error-message">{errors.location}</p>
          )}

          {message && (
            <p
              role="status"
              className={success ? "success-message" : "error-message"}
            >
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default ReportItem