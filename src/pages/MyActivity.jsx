
import { useEffect, useState } from "react";
import api from "../api";

function MyActivity() {
    const [reports, setReports] = useState([]);
    const [claims, setClaims] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadActivity = async () => {
            try {
                const [reportResponse, claimResponse] =
                    await Promise.all([
                        api.get("/items/mine"),
                        api.get("/claims/mine")
                    ]);

                setReports(reportResponse.data);
                setClaims(claimResponse.data);

            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load your activity."
                );
            } finally {
                setLoading(false);
            }
        };

        loadActivity();
    }, []);

    if (loading) return <p>Loading your activity...</p>;

    return (
        <section className="page-container">
            <h1>My Activity</h1>

            {message && <p className="error-message">{message}</p>}

            <h2>My Reports</h2>

            {reports.length === 0 && <p>No reports submitted yet.</p>}

            <div className="items-grid">
                {reports.map(item => (
                    <article className="item-card" key={item.id}>
                        <h3>{item.title}</h3>
                        <p>Type: {item.item_type}</p>
                        <p>Location: {item.location}</p>
                        <p>Status: {item.status}</p>
                    </article>
                ))}
            </div>

            <h2>My Ownership Claims</h2>

            {claims.length === 0 && <p>No claims submitted yet.</p>}

            <div className="items-grid">
                {claims.map(claim => (
                    <article className="item-card" key={claim.id}>
                        <h3>{claim.item_title}</h3>
                        <p>Claim status: {claim.status}</p>
                        <p>
                            Administrator response:
                            {claim.admin_response || "Awaiting review"}
                        </p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default MyActivity;

