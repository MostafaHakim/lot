import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Master() {
  const [masters, setMasters] = useState([]);
  const [form, setForm] = useState({ masterName: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ডেটা ফেচ
  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`);
        if (!res.ok) throw new Error("Failed to fetch masters");
        const data = await res.json();
        setMasters(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load master profiles.");
      } finally {
        setLoading(false);
      }
    };
    fetchMasters();
  }, []);

  // ফর্ম সাবমিট
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to add master");
      const data = await res.json();
      setMasters((prev) => [...prev, data]);
      setForm({ masterName: "", address: "" });
    } catch (err) {
      console.error(err);
      setError("Unable to add master.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-md rounded-lg mt-20">
      <div className="flex flex-row items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Master</h2>
        <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
          Back
        </Link>
      </div>
      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
      )}

      {/* Loading State */}
      {loading ? (
        <p className="text-gray-500">Loading masters...</p>
      ) : (
        <ul className="mb-6 space-y-2">
          {masters.map((m) => (
            <li key={m._id}>
              <Link
                to={`/master/${m.masterName}`}
                className="block border p-3 rounded-md shadow-sm hover:shadow-md transition-all duration-300 hover:bg-blue-50"
              >
                <span className="font-semibold text-lg">{m.masterName}</span>
                {m.address && (
                  <p className="text-sm text-gray-600">{m.address}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Add Master Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border-t pt-4 mt-4">
        <input
          type="text"
          placeholder="Master Name"
          value={form.masterName}
          onChange={(e) => setForm({ ...form, masterName: e.target.value })}
          className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
        <input
          type="text"
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white p-2 w-full rounded-md hover:bg-blue-600 transition-colors duration-200"
        >
          Add Master
        </button>
      </form>
    </div>
  );
}

export default Master;
