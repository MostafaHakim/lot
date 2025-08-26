// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";

// function Party() {
//   const [party, setParty] = useState([]);
//   const [master, setMaster] = useState([]);
//   const [form, setForm] = useState({
//     partyName: "",
//     partyMasterName: "",
//     address: "",
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // Party ফেচ
//   useEffect(() => {
//     const fetchParty = async () => {
//       try {
//         const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`);
//         if (!res.ok) throw new Error("Failed to fetch party");
//         const data = await res.json();

//         const sortedData = data.sort((a, b) =>
//           a.partyName.localeCompare(b.partyName)
//         );
//         setParty(sortedData);
//       } catch (err) {
//         console.error(err);
//         setError("Unable to load party list.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchParty();
//   }, []);

//   // Master ফেচ
//   useEffect(() => {
//     const fetchMaster = async () => {
//       try {
//         const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`);
//         if (!res.ok) throw new Error("Failed to fetch master");
//         const data = await res.json();

//         const sortedData = data.sort((a, b) =>
//           a.masterName.localeCompare(b.masterName)
//         );
//         setMaster(sortedData);
//       } catch (err) {
//         console.error(err);
//         setError("Unable to load master list.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchMaster();
//   }, []);

//   // ফর্ম সাবমিট
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(form),
//       });
//       if (!res.ok) throw new Error("Failed to add party");
//       const data = await res.json();

//       setParty((prev) =>
//         [...prev, data].sort((a, b) => a.partyName.localeCompare(b.partyName))
//       );
//       setForm({ partyName: "", partyMasterName: "", address: "" });
//     } catch (err) {
//       console.error(err);
//       setError("Unable to add party.");
//     }
//   };

//   return (
//     <div className="max-w-6xl mx-auto p-6 bg-white shadow-md rounded-lg mt-20">
//       <div className="flex flex-row items-center justify-between mb-6">
//         <h2 className="text-2xl font-bold text-gray-800">Party</h2>
//         <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
//           Back
//         </Link>
//       </div>

//       {/* Error Message */}
//       {error && (
//         <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
//       )}

//       {/* Loading State */}
//       {loading ? (
//         <p className="text-gray-500">Loading parties...</p>
//       ) : (
//         <div className="mb-6 space-y-6">
//           {/* ✅ Master অনুযায়ী Group */}
//           {master.map((m) => {
//             const relatedParties = party.filter(
//               (p) => p.partyMasterName === m.masterName
//             );
//             if (relatedParties.length === 0) return null;

//             return (
//               <div key={m._id} className="border rounded-md p-4">
//                 <h3 className="text-lg font-semibold text-gray-700 mb-2">
//                   {m.masterName}
//                 </h3>
//                 <ul className="space-y-2">
//                   {relatedParties.map((p) => (
//                     <li key={p._id}>
//                       <Link
//                         to={`/party/${encodeURIComponent(p.partyName)}`}
//                         className="block border p-3 rounded-md shadow-sm hover:shadow-xl transition-all duration-200 hover:bg-sky-500 hover:text-white"
//                       >
//                         <span className="font-semibold text-lg">
//                           {p.partyName}
//                         </span>
//                         {p.address && (
//                           <p className="text-sm text-gray-600">{p.address}</p>
//                         )}
//                       </Link>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             );
//           })}

//           {/* ✅ যেসব Party এর master নাই সেগুলা নিচে আসবে */}
//           {party.filter(
//             (p) =>
//               !master.some((m) => m.masterName === p.partyMasterName) ||
//               !p.partyMasterName
//           ).length > 0 && (
//             <div className="border rounded-md p-4">
//               <h3 className="text-lg font-semibold text-gray-700 mb-2">
//                 Without Master
//               </h3>
//               <ul className="space-y-2">
//                 {party
//                   .filter(
//                     (p) =>
//                       !master.some((m) => m.masterName === p.partyMasterName) ||
//                       !p.partyMasterName
//                   )
//                   .map((p) => (
//                     <li key={p._id}>
//                       <Link
//                         to={`/party/${encodeURIComponent(p.partyName)}`}
//                         className="block border p-3 rounded-md shadow-sm hover:shadow-xl transition-all duration-200 hover:bg-sky-500 hover:text-white"
//                       >
//                         <span className="font-semibold text-lg">
//                           {p.partyName}
//                         </span>
//                         {p.address && (
//                           <p className="text-sm text-gray-600">{p.address}</p>
//                         )}
//                       </Link>
//                     </li>
//                   ))}
//               </ul>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Add Party Form */}
//       <form onSubmit={handleSubmit} className="space-y-4 border-t pt-4 mt-4">
//         <input
//           type="text"
//           placeholder="Party Name"
//           value={form.partyName}
//           onChange={(e) => setForm({ ...form, partyName: e.target.value })}
//           className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
//           required
//         />
//         <input
//           type="text"
//           placeholder="Master Name"
//           value={form.partyMasterName}
//           onChange={(e) =>
//             setForm({ ...form, partyMasterName: e.target.value })
//           }
//           className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
//           required
//         />
//         <input
//           type="text"
//           placeholder="Address"
//           value={form.address}
//           onChange={(e) => setForm({ ...form, address: e.target.value })}
//           className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
//         />
//         <button
//           type="submit"
//           className="bg-blue-500 text-white p-2 w-full rounded-md hover:bg-blue-600 transition-colors duration-200"
//         >
//           Add Party
//         </button>
//       </form>
//     </div>
//   );
// }

// export default Party;
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";

function Party() {
  const [party, setParty] = useState([]);
  const [master, setMaster] = useState([]);
  const [form, setForm] = useState({
    partyName: "",
    partyMasterName: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Party ফেচ
  useEffect(() => {
    const fetchParty = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`);
        if (!res.ok) throw new Error("Failed to fetch party");
        const data = await res.json();

        const sortedData = data.sort((a, b) =>
          a.partyName.localeCompare(b.partyName)
        );
        setParty(sortedData);
      } catch (err) {
        console.error(err);
        setError("Unable to load party list.");
      } finally {
        setLoading(false);
      }
    };
    fetchParty();
  }, []);

  // Master ফেচ
  useEffect(() => {
    const fetchMaster = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`);
        if (!res.ok) throw new Error("Failed to fetch master");
        const data = await res.json();

        const sortedData = data.sort((a, b) =>
          a.masterName.localeCompare(b.masterName)
        );
        setMaster(sortedData);
      } catch (err) {
        console.error(err);
        setError("Unable to load master list.");
      } finally {
        setLoading(false);
      }
    };
    fetchMaster();
  }, []);

  // ফর্ম সাবমিট
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to add party");
      const data = await res.json();

      setParty((prev) =>
        [...prev, data].sort((a, b) => a.partyName.localeCompare(b.partyName))
      );
      setForm({ partyName: "", partyMasterName: "", address: "" });
    } catch (err) {
      console.error(err);
      setError("Unable to add party.");
    }
  };

  // ✅ Export Function (with personnel)
  const exportToExcel = () => {
    // party এর ডাটা থেকে এক্সেল তৈরি
    const worksheet = XLSX.utils.json_to_sheet(
      party.flatMap((p) => {
        // যদি personnel থাকে তাহলে প্রত্যেকটা আলাদা row
        if (p.personnel && p.personnel.length > 0) {
          return p.personnel.map((person) => ({
            "Party Name": p.partyName,
            "Master Name": p.partyMasterName || "",
            Address: p.address || "",
            "Person Name": person.personName || "",
            Designation: person.personDesignation || "",
            "Person Mobile": person.personMobileNumber || "",
          }));
        } else {
          // যদি personnel না থাকে তাহলে শুধু party info
          return {
            "Party Name": p.partyName,
            "Master Name": p.partyMasterName || "",
            Address: p.address || "",
            "Person Name": "",
            Designation: "",
            "Person Mobile": "",
          };
        }
      })
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Parties");

    XLSX.writeFile(workbook, "Party_List.xlsx");
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-md rounded-lg mt-20">
      <div className="flex flex-row items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Party</h2>
        <div className="flex gap-2">
          <button
            onClick={exportToExcel}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
          >
            Export
          </button>
          <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
            Back
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
      )}

      {/* Loading State */}
      {loading ? (
        <p className="text-gray-500">Loading parties...</p>
      ) : (
        <div className="mb-6 space-y-6">
          {/* ✅ Master অনুযায়ী Group */}
          {master.map((m) => {
            const relatedParties = party.filter(
              (p) => p.partyMasterName === m.masterName
            );
            if (relatedParties.length === 0) return null;

            return (
              <div key={m._id} className="border rounded-md p-4">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  {m.masterName}
                </h3>
                <ul className="space-y-2">
                  {relatedParties.map((p) => (
                    <li key={p._id}>
                      <Link
                        to={`/party/${encodeURIComponent(p.partyName)}`}
                        className="block border p-3 rounded-md shadow-sm hover:shadow-xl transition-all duration-200 hover:bg-sky-500 hover:text-white"
                      >
                        <span className="font-semibold text-lg">
                          {p.partyName}
                        </span>
                        {p.address && (
                          <p className="text-sm text-gray-600">{p.address}</p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {/* ✅ যেসব Party এর master নাই সেগুলা নিচে আসবে */}
          {party.filter(
            (p) =>
              !master.some((m) => m.masterName === p.partyMasterName) ||
              !p.partyMasterName
          ).length > 0 && (
            <div className="border rounded-md p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Without Master
              </h3>
              <ul className="space-y-2">
                {party
                  .filter(
                    (p) =>
                      !master.some((m) => m.masterName === p.partyMasterName) ||
                      !p.partyMasterName
                  )
                  .map((p) => (
                    <li key={p._id}>
                      <Link
                        to={`/party/${encodeURIComponent(p.partyName)}`}
                        className="block border p-3 rounded-md shadow-sm hover:shadow-xl transition-all duration-200 hover:bg-sky-500 hover:text-white"
                      >
                        <span className="font-semibold text-lg">
                          {p.partyName}
                        </span>
                        {p.address && (
                          <p className="text-sm text-gray-600">{p.address}</p>
                        )}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Add Party Form */}
      <form onSubmit={handleSubmit} className="space-y-4 border-t pt-4 mt-4">
        <input
          type="text"
          placeholder="Party Name"
          value={form.partyName}
          onChange={(e) => setForm({ ...form, partyName: e.target.value })}
          className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
        <input
          type="text"
          placeholder="Master Name"
          value={form.partyMasterName}
          onChange={(e) =>
            setForm({ ...form, partyMasterName: e.target.value })
          }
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
          Add Party
        </button>
      </form>
    </div>
  );
}

export default Party;
