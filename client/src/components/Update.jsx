import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function Update() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    partyName: "",
    partyMasterName: "",
    address: "",
    personnel: [], // 👈 এখানে একাধিক person থাকবে
  });
  const [master, setMaster] = useState([]);
  const [loading, setLoading] = useState(true);

  // আগের Party Data লোড করা
  useEffect(() => {
    fetch(`${import.meta.env.VITE_BASE_URL}/party/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          partyName: data.partyName,
          partyMasterName: data.partyMasterName,
          address: data.address,
          personnel: data.personnel || [],
        });
        setLoading(false);
      });
  }, [id]);

  // Master লিস্ট লোড করা
  useEffect(() => {
    fetch(`${import.meta.env.VITE_BASE_URL}/master`)
      .then((res) => res.json())
      .then((data) => {
        setMaster(data);
        setLoading(false);
      });
  }, []);

  // ইনপুট পরিবর্তন
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // personnel ইনপুট পরিবর্তন
  const handlePersonChange = (index, field, value) => {
    const updated = [...form.personnel];
    updated[index][field] = value;
    setForm({ ...form, personnel: updated });
  };

  // নতুন person যোগ
  const addPerson = () => {
    setForm({
      ...form,
      personnel: [
        ...form.personnel,
        { personName: "", personDesignation: "", personMobileNumber: "" },
      ],
    });
  };

  // কোনো person মুছতে চাইলে
  const removePerson = (index) => {
    const updated = form.personnel.filter((_, i) => i !== index);
    setForm({ ...form, personnel: updated });
  };

  // সাবমিট করলে আপডেট হবে
  const handleSubmit = (e) => {
    e.preventDefault();
    fetch(`${import.meta.env.VITE_BASE_URL}/party/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Party updated successfully!");
        navigate("/party");
      })
      .catch((err) => console.error(err));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-md mx-auto p-4 shadow-md rounded-lg">
      <h2 className="text-xl font-bold mb-4">Update Party</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block">Party Name</label>
          <input
            type="text"
            name="partyName"
            value={form.partyName}
            onChange={handleChange}
            className="border w-full p-2 rounded"
            required
          />
        </div>
        <div>
          <label className="block">Party Master Name</label>

          {form.partyMasterName ? (
            <p className="border w-full p-2 rounded bg-gray-100">
              {form.partyMasterName}
            </p>
          ) : (
            <select
              name="partyMasterName"
              value={form.partyMasterName}
              onChange={handleChange}
              className="border w-full p-2 rounded"
              required
            >
              <option value="">Select Master</option>
              {master.map((m) => (
                <option key={m._id} value={m.masterName}>
                  {m.masterName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block">Address</label>
          <input
            type="text"
            name="address"
            value={form.address}
            onChange={handleChange}
            className="border w-full p-2 rounded"
          />
        </div>

        {/* Personnel Section */}
        <div>
          <h3 className="font-semibold mb-2">Personnel</h3>
          {form.personnel.map((person, index) => (
            <div
              key={index}
              className="border p-2 rounded mb-2 flex flex-col gap-2"
            >
              <input
                type="text"
                placeholder="Name"
                value={person.personName}
                onChange={(e) =>
                  handlePersonChange(index, "personName", e.target.value)
                }
                className="border p-1 rounded"
              />
              <input
                type="text"
                placeholder="Designation"
                value={person.personDesignation}
                onChange={(e) =>
                  handlePersonChange(index, "personDesignation", e.target.value)
                }
                className="border p-1 rounded"
              />
              <input
                type="text"
                placeholder="Mobile Number"
                value={person.personMobileNumber}
                onChange={(e) =>
                  handlePersonChange(
                    index,
                    "personMobileNumber",
                    e.target.value
                  )
                }
                className="border p-1 rounded"
              />
              <button
                type="button"
                onClick={() => removePerson(index)}
                className="bg-red-500 text-white px-2 py-1 rounded"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addPerson}
            className="bg-green-500 text-white px-3 py-1 rounded"
          >
            + Add Person
          </button>
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Update
        </button>
      </form>
    </div>
  );
}

export default Update;
