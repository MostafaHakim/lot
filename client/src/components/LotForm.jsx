// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";

// const createEmptyThans = (count = 10) =>
//   Array.from({ length: count }, () => ({
//     greigeYrd: "",
//     Status: "Received",
//   }));

// export default function LotForm() {
//   const [formData, setFormData] = useState({
//     DateofReceived: "",
//     masterName: "",
//     partyName: "",
//     partysChalanNo: "",
//     lotNumber: "",
//     fabricType: "",
//     fabricQuality: "",
//     totalThan: "",
//     totalGriege: "",
//     comments: "",
//     thans: createEmptyThans(),
//   });

//   const [partySuggestions, setPartySuggestions] = useState([]);

//   const [masterSuggestions, setMasterSuggestions] = useState([]);

//   const [check, setCheck] = useState(false);
//   const [showPartySuggestions, setShowPartySuggestions] = useState(false);
//   const [showMasterSuggestions, setShowMasterSuggestions] = useState(false);
//   const [submissionStatus, setSubmissionStatus] = useState("");
//   const [isBulkEntry, setIsBulkEntry] = useState(false);

//   useEffect(() => {
//     const fetchInitialData = async () => {
//       try {
//         const [lotRes, partyRes, masterRes] = await Promise.all([
//           fetch(`${import.meta.env.VITE_BASE_URL}/lot/maxlot`),
//           fetch(`${import.meta.env.VITE_BASE_URL}/party`),
//           fetch(`${import.meta.env.VITE_BASE_URL}/master`),
//         ]);

//         const lotData = await lotRes.json();
//         const partyData = await partyRes.json();
//         const masterData = await masterRes.json();

//         setFormData((prev) => ({
//           ...prev,
//           lotNumber: lotData.nextLotNumber || "",
//         }));

//         setPartySuggestions(
//           partyData
//             .map((p) => (typeof p.partyName === "string" ? p.partyName : ""))
//             .filter(Boolean)
//             .sort((a, b) => a.localeCompare(b))
//         );
//         setMasterSuggestions(
//           masterData
//             .map((m) => (typeof m.masterName === "string" ? m.masterName : ""))
//             .filter(Boolean)
//             .sort((a, b) => a.localeCompare(b))
//         );
//       } catch (err) {
//         console.error("Error initializing form:", err);
//       }
//     };

//     fetchInitialData();
//   }, []);

//   const handleChange = (e, index = null) => {
//     const { name, value } = e.target;

//     if (index !== null && name === "greigeYrd") {
//       setFormData((prev) => {
//         const updatedThans = [...prev.thans];
//         updatedThans[index].greigeYrd = value;
//         return { ...prev, thans: updatedThans };
//       });
//     } else {
//       setFormData((prev) => ({ ...prev, [name]: value }));

//       if (name === "partyName") setShowPartySuggestions(true);
//       if (name === "masterName") setShowMasterSuggestions(true);
//     }
//   };

//   const handlePartySelect = (name) => {
//     setFormData((prev) => ({ ...prev, partyName: name }));
//     setShowPartySuggestions(false);
//   };

//   const handleMasterSelect = (name) => {
//     setFormData((prev) => ({ ...prev, masterName: name }));
//     setShowMasterSuggestions(false);
//   };

//   const addMultipleThans = (count) => {
//     setFormData((prev) => ({
//       ...prev,
//       thans: [...prev.thans, ...createEmptyThans(count)],
//     }));
//   };

//   const handleAddParty = async () => {
//     const name = formData.partyName.trim();
//     if (!name) return;

//     try {
//       const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ partyName: name }),
//       });

//       if (!res.ok) throw new Error("Failed to add party");

//       setPartySuggestions((prev) => [...prev, name].sort());
//       setSubmissionStatus("✅ Party added successfully!");
//     } catch (err) {
//       console.error("Error adding party:", err);
//       setSubmissionStatus("❌ Error adding party.");
//     }
//   };

//   const handleAddMaster = async () => {
//     const name = formData.masterName.trim();
//     if (!name) return;

//     try {
//       const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ masterName: name }),
//       });

//       if (!res.ok) throw new Error("Failed to add master");

//       setMasterSuggestions((prev) => [...prev, name].sort());
//       setSubmissionStatus("✅ Master added successfully!");
//     } catch (err) {
//       console.error("Error adding master:", err);
//       setSubmissionStatus("❌ Error adding master.");
//     }
//   };

//   const totalGreigeYards = formData.thans.reduce((sum, than) => {
//     const val = parseFloat(than.greigeYrd);
//     return sum + (isNaN(val) ? 0 : val);
//   }, 0);

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     let finalData = { ...formData };

//     if (isBulkEntry) {
//       // Bulk entry হলে thans একেবারে খালি
//       finalData.thans = [];
//     } else {
//       const filteredThans = formData.thans.filter(
//         (than) => than.greigeYrd.trim() !== ""
//       );
//       finalData.thans = filteredThans;
//       finalData.totalThan = filteredThans.length.toString();
//       finalData.totalGriege = totalGreigeYards.toFixed(2);
//     }

//     try {
//       const response = await fetch(`${import.meta.env.VITE_BASE_URL}/lot`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(finalData),
//       });

//       if (!response.ok) throw new Error("Form submission failed");

//       const result = await response.json();
//       console.log("Saved:", result);
//       setSubmissionStatus("✅ Form submitted successfully!");

//       setFormData({
//         DateofReceived: "",
//         masterName: "",
//         partyName: "",
//         partysChalanNo: "",
//         lotNumber: parseInt(formData.lotNumber) + 1,
//         fabricType: "",
//         fabricQuality: "",
//         totalThan: "",
//         totalGriege: "",
//         comments: "",
//         thans: createEmptyThans(),
//       });
//       setCheck(false);
//       setIsBulkEntry(false);
//     } catch (error) {
//       console.error("Error submitting form:", error);
//       setSubmissionStatus("❌ Form submission failed.");
//     }

//     setTimeout(() => setSubmissionStatus(""), 4000);
//   };

//   const partyNotExists =
//     formData.partyName.trim() &&
//     !partySuggestions.includes(formData.partyName.trim());

//   const masterNotExists =
//     formData.masterName.trim() &&
//     !masterSuggestions.includes(formData.masterName.trim());

//   return (
//     <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-md mt-6">
//       <div className="w-full flex items-center justify-end">
//         <Link
//           className="py-2 px-8 bg-sky-500 text-white rounded-xl shadow-md"
//           to="/"
//         >
//           Back
//         </Link>
//       </div>
//       <h2 className="text-2xl font-bold mb-4 text-gray-700">
//         Grey In - Lot Entry Form
//       </h2>

//       {submissionStatus && (
//         <div
//           className={`p-3 rounded mb-4 text-sm font-medium ${
//             submissionStatus.includes("✅")
//               ? "bg-green-100 text-green-800"
//               : "bg-red-100 text-red-700"
//           }`}
//         >
//           {submissionStatus}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         {/* Date of Received */}
//         <div>
//           <label className="block font-medium text-gray-600">
//             Date of Received
//           </label>
//           <input
//             type="date"
//             name="DateofReceived"
//             value={formData.DateofReceived}
//             onChange={handleChange}
//             className="w-full mt-1 p-2 border rounded-md"
//           />
//         </div>

//         {/* Master's Name */}
//         <div className="relative">
//           <label className="block font-medium text-gray-600">
//             Master's Name
//           </label>
//           <div className="flex gap-2">
//             <input
//               type="text"
//               name="masterName"
//               autoComplete="off"
//               value={formData.masterName}
//               onChange={handleChange}
//               onBlur={() =>
//                 setTimeout(() => setShowMasterSuggestions(false), 100)
//               }
//               onFocus={() => setShowMasterSuggestions(true)}
//               className="w-full mt-1 p-2 border rounded-md"
//             />
//             {masterNotExists && (
//               <button
//                 type="button"
//                 onClick={handleAddMaster}
//                 className="mt-1 px-3 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
//               >
//                 ➕ Add Master
//               </button>
//             )}
//           </div>
//           {showMasterSuggestions && formData.masterName && (
//             <ul className="absolute z-10 bg-white border w-full mt-1 rounded-md max-h-40 overflow-y-auto shadow">
//               {masterSuggestions
//                 .filter((m) =>
//                   m.toLowerCase().includes(formData.masterName.toLowerCase())
//                 )
//                 .map((name, idx) => (
//                   <li
//                     key={idx}
//                     onClick={() => handleMasterSelect(name)}
//                     className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//                   >
//                     {name}
//                   </li>
//                 ))}
//             </ul>
//           )}
//         </div>

//         {/* Party's Name */}
//         <div className="relative">
//           <label className="block font-medium text-gray-600">
//             Party's Name
//           </label>
//           <div className="flex gap-2">
//             <input
//               type="text"
//               name="partyName"
//               autoComplete="off"
//               value={formData.partyName}
//               onChange={handleChange}
//               onBlur={() =>
//                 setTimeout(() => setShowPartySuggestions(false), 100)
//               }
//               onFocus={() => setShowPartySuggestions(true)}
//               className="w-full mt-1 p-2 border rounded-md"
//             />
//             {partyNotExists && (
//               <button
//                 type="button"
//                 onClick={handleAddParty}
//                 className="mt-1 px-3 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
//               >
//                 ➕ Add Party
//               </button>
//             )}
//           </div>
//           {showPartySuggestions && formData.partyName && (
//             <ul className="absolute z-10 bg-white border w-full mt-1 rounded-md max-h-40 overflow-y-auto shadow">
//               {partySuggestions
//                 .filter((p) =>
//                   p.toLowerCase().includes(formData.partyName.toLowerCase())
//                 )
//                 .map((name, idx) => (
//                   <li
//                     key={idx}
//                     onClick={() => handlePartySelect(name)}
//                     className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//                   >
//                     {name}
//                   </li>
//                 ))}
//             </ul>
//           )}
//         </div>

//         {/* Lot Number */}
//         <div>
//           <label className="block font-medium text-gray-600">Lot Number</label>
//           <input
//             type="number"
//             name="lotNumber"
//             value={formData.lotNumber}
//             readOnly
//             className="w-full mt-1 p-2 border rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
//           />
//         </div>

//         {/* Fabric Type */}
//         <div>
//           <label className="block font-medium text-gray-600">Fabric Type</label>
//           <input
//             type="text"
//             name="fabricType"
//             value={formData.fabricType}
//             onChange={handleChange}
//             className="w-full mt-1 p-2 border rounded-md"
//           />
//         </div>

//         {/* Fabric Quality */}
//         <div>
//           <label className="block font-medium text-gray-600">
//             Fabric Quality
//           </label>
//           <input
//             type="text"
//             name="fabricQuality"
//             value={formData.fabricQuality}
//             onChange={handleChange}
//             className="w-full mt-1 p-2 border rounded-md"
//           />
//         </div>

//         {/* Comments */}
//         <div>
//           <label className="block font-medium text-gray-600">Comments</label>
//           <input
//             type="text"
//             name="comments"
//             value={formData.comments}
//             onChange={handleChange}
//             className="w-full mt-1 p-2 border rounded-md"
//           />
//         </div>

//         {/* Bulk Entry */}
//         <div className="flex items-center gap-2">
//           <input
//             type="checkbox"
//             id="bulkEntry"
//             checked={isBulkEntry}
//             onChange={() => setIsBulkEntry(!isBulkEntry)}
//           />
//           <label htmlFor="bulkEntry" className="text-gray-700">
//             Bulk Entry (Total Than & Greige Yards)
//           </label>
//         </div>

//         {isBulkEntry ? (
//           <div className="grid grid-cols-2 gap-4 mt-2">
//             <div>
//               <label className="block font-medium text-gray-600">
//                 Total Thans
//               </label>
//               <input
//                 type="number"
//                 name="totalThan"
//                 value={formData.totalThan}
//                 onChange={handleChange}
//                 className="w-full mt-1 p-2 border rounded-md"
//               />
//             </div>
//             <div>
//               <label className="block font-medium text-gray-600">
//                 Total Greige Yards
//               </label>
//               <input
//                 type="number"
//                 step="0.01"
//                 name="totalGriege"
//                 value={formData.totalGriege}
//                 onChange={handleChange}
//                 className="w-full mt-1 p-2 border rounded-md"
//               />
//             </div>
//           </div>
//         ) : (
//           <div>
//             <div className="flex items-center justify-between mb-2">
//               <label className="block font-medium text-gray-600">
//                 Thans (Greige Yards)
//               </label>
//               <div className="space-x-2">
//                 {[10, 50, 100].map((n) => (
//                   <button
//                     key={n}
//                     type="button"
//                     onClick={() => addMultipleThans(n)}
//                     className="text-sm text-blue-600 hover:underline"
//                   >
//                     +{n}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div className="grid grid-cols-6 gap-1">
//               {formData.thans.map((than, index) => (
//                 <input
//                   key={index}
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   name="greigeYrd"
//                   value={than.greigeYrd}
//                   onChange={(e) => handleChange(e, index)}
//                   className="p-2 border rounded-md placeholder:text-xs"
//                   placeholder={`T-${index + 1}`}
//                 />
//               ))}
//             </div>
//             <div className="text-right text-gray-700 font-semibold mt-2">
//               Total Greige Yards: {totalGreigeYards.toFixed(2)}
//             </div>
//           </div>
//         )}

//         {/* Ready to submit */}
//         <div className="flex items-center gap-2">
//           <input
//             type="checkbox"
//             id="check"
//             checked={check}
//             onChange={() => setCheck(!check)}
//           />
//           <label htmlFor="check" className="text-gray-700">
//             Are you ready to submit?
//           </label>
//         </div>

//         {/* Submit button */}
//         <button
//           type="submit"
//           disabled={!check}
//           className={`px-6 py-2 rounded-md transition ${
//             check
//               ? "bg-blue-600 text-white hover:bg-blue-700"
//               : "bg-gray-300 text-gray-500 cursor-not-allowed"
//           }`}
//         >
//           Submit
//         </button>
//       </form>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const createEmptyThans = (count = 10) =>
  Array.from({ length: count }, () => ({
    greigeYrd: "",
    Status: "Received",
  }));

export default function LotForm() {
  const [formData, setFormData] = useState({
    DateofReceived: "",
    masterName: "",
    partyName: "",
    partysChalanNo: "",
    lotNumber: "",
    fabricType: "",
    fabricQuality: "",
    totalThan: "",
    totalGriege: "",
    comments: "",
    thans: createEmptyThans(),
  });

  const [partySuggestions, setPartySuggestions] = useState([]);
  const [masterSuggestions, setMasterSuggestions] = useState([]);

  const [check, setCheck] = useState(false);
  const [showPartySuggestions, setShowPartySuggestions] = useState(false);
  const [showMasterSuggestions, setShowMasterSuggestions] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState("");
  const [isBulkEntry, setIsBulkEntry] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [lotRes, partyRes, masterRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_BASE_URL}/lot/maxlot`),
          fetch(`${import.meta.env.VITE_BASE_URL}/party`),
          fetch(`${import.meta.env.VITE_BASE_URL}/master`),
        ]);

        const lotData = await lotRes.json();
        const partyData = await partyRes.json();
        const masterData = await masterRes.json();

        setFormData((prev) => ({
          ...prev,
          lotNumber: lotData.nextLotNumber || "",
        }));

        // এখন partySuggestions এ পুরো object রাখছি
        setPartySuggestions(
          partyData
            .filter((p) => typeof p.partyName === "string")
            .map((p) => ({
              partyName: p.partyName,
              masterName: p.partyMasterName || "",
            }))
            .sort((a, b) => a.partyName.localeCompare(b.partyName))
        );

        setMasterSuggestions(
          masterData
            .map((m) => (typeof m.masterName === "string" ? m.masterName : ""))
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b))
        );
      } catch (err) {
        console.error("Error initializing form:", err);
      }
    };

    fetchInitialData();
  }, []);

  const handleChange = (e, index = null) => {
    const { name, value } = e.target;

    if (index !== null && name === "greigeYrd") {
      setFormData((prev) => {
        const updatedThans = [...prev.thans];
        updatedThans[index].greigeYrd = value;
        return { ...prev, thans: updatedThans };
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));

      if (name === "partyName") setShowPartySuggestions(true);
      if (name === "masterName") setShowMasterSuggestions(true);
    }
  };

  const handlePartySelect = (name) => {
    const selectedParty = partySuggestions.find((p) => p.partyName === name);

    setFormData((prev) => ({
      ...prev,
      partyName: name,
      masterName: selectedParty?.masterName || "",
    }));

    setShowPartySuggestions(false);

    // যদি ওই পার্টির master না থাকে তাহলে সাজেস্ট লিস্ট খুলে যাবে
    if (!selectedParty?.masterName) {
      setShowMasterSuggestions(true);
    }
  };

  const handleMasterSelect = (name) => {
    setFormData((prev) => ({ ...prev, masterName: name }));
    setShowMasterSuggestions(false);
  };

  const addMultipleThans = (count) => {
    setFormData((prev) => ({
      ...prev,
      thans: [...prev.thans, ...createEmptyThans(count)],
    }));
  };

  const handleAddParty = async () => {
    const name = formData.partyName.trim();
    const master = formData.masterName.trim();
    if (!name) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/party`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partyName: name, partyMasterName: master }),
      });

      if (!res.ok) throw new Error("Failed to add party");

      setPartySuggestions((prev) =>
        [...prev, { partyName: name, masterName: master }].sort((a, b) =>
          a.partyName.localeCompare(b.partyName)
        )
      );
      setSubmissionStatus("✅ Party added successfully!");
    } catch (err) {
      console.error("Error adding party:", err);
      setSubmissionStatus("❌ Error adding party.");
    }
  };
  const handleAddMaster = async () => {
    const name = formData.masterName.trim();
    if (!name) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/master`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterName: name }),
      });

      if (!res.ok) throw new Error("Failed to add master");

      setMasterSuggestions((prev) => [...prev, name].sort());
      setSubmissionStatus("✅ Master added successfully!");
    } catch (err) {
      console.error("Error adding master:", err);
      setSubmissionStatus("❌ Error adding master.");
    }
  };

  const totalGreigeYards = formData.thans.reduce((sum, than) => {
    const val = parseFloat(than.greigeYrd);
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalData = { ...formData };

    if (isBulkEntry) {
      finalData.thans = [];
    } else {
      const filteredThans = formData.thans.filter(
        (than) => than.greigeYrd.trim() !== ""
      );
      finalData.thans = filteredThans;
      finalData.totalThan = filteredThans.length.toString();
      finalData.totalGriege = totalGreigeYards.toFixed(2);
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/lot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });

      if (!response.ok) throw new Error("Form submission failed");

      const result = await response.json();
      console.log("Saved:", result);
      setSubmissionStatus("✅ Form submitted successfully!");

      setFormData({
        DateofReceived: "",
        masterName: "",
        partyName: "",
        partysChalanNo: "",
        lotNumber: parseInt(formData.lotNumber) + 1,
        fabricType: "",
        fabricQuality: "",
        totalThan: "",
        totalGriege: "",
        comments: "",
        thans: createEmptyThans(),
      });
      setCheck(false);
      setIsBulkEntry(false);
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmissionStatus("❌ Form submission failed.");
    }

    setTimeout(() => setSubmissionStatus(""), 4000);
  };

  const partyNotExists =
    formData.partyName.trim() &&
    !partySuggestions.some((p) => p.partyName === formData.partyName.trim());

  const masterNotExists =
    formData.masterName.trim() &&
    !masterSuggestions.includes(formData.masterName.trim());

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-md mt-6">
      <div className="w-full flex items-center justify-end">
        <Link
          className="py-2 px-8 bg-sky-500 text-white rounded-xl shadow-md"
          to="/"
        >
          Back
        </Link>
      </div>
      <h2 className="text-2xl font-bold mb-4 text-gray-700">
        Grey In - Lot Entry Form
      </h2>

      {submissionStatus && (
        <div
          className={`p-3 rounded mb-4 text-sm font-medium ${
            submissionStatus.includes("✅")
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-700"
          }`}
        >
          {submissionStatus}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Date of Received */}
        <div>
          <label className="block font-medium text-gray-600">
            Date of Received
          </label>
          <input
            type="date"
            name="DateofReceived"
            value={formData.DateofReceived}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md"
          />
        </div>

        {/* Master's Name */}
        <div className="relative">
          <label className="block font-medium text-gray-600">
            Master's Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="masterName"
              autoComplete="off"
              value={formData.masterName}
              onChange={handleChange}
              onBlur={() =>
                setTimeout(() => setShowMasterSuggestions(false), 100)
              }
              onFocus={() => setShowMasterSuggestions(true)}
              className="w-full mt-1 p-2 border rounded-md"
            />
            {masterNotExists && (
              <button
                type="button"
                onClick={handleAddMaster}
                className="mt-1 px-3 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              >
                ➕ Add Master
              </button>
            )}
          </div>
          {showMasterSuggestions && formData.masterName && (
            <ul className="absolute z-10 bg-white border w-full mt-1 rounded-md max-h-40 overflow-y-auto shadow">
              {masterSuggestions
                .filter((m) =>
                  m.toLowerCase().includes(formData.masterName.toLowerCase())
                )
                .map((name, idx) => (
                  <li
                    key={idx}
                    onClick={() => handleMasterSelect(name)}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {name}
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* Party's Name */}
        <div className="relative">
          <label className="block font-medium text-gray-600">
            Party's Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="partyName"
              autoComplete="off"
              value={formData.partyName}
              onChange={handleChange}
              onBlur={() =>
                setTimeout(() => setShowPartySuggestions(false), 100)
              }
              onFocus={() => setShowPartySuggestions(true)}
              className="w-full mt-1 p-2 border rounded-md"
            />
            {partyNotExists && (
              <button
                type="button"
                onClick={handleAddParty}
                className="mt-1 px-3 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              >
                ➕ Add Party
              </button>
            )}
          </div>
          {showPartySuggestions && formData.partyName && (
            <ul className="absolute z-10 bg-white border w-full mt-1 rounded-md max-h-40 overflow-y-auto shadow">
              {partySuggestions
                .filter((p) =>
                  p.partyName
                    .toLowerCase()
                    .includes(formData.partyName.toLowerCase())
                )
                .map((p, idx) => (
                  <li
                    key={idx}
                    onClick={() => handlePartySelect(p.partyName)}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {p.partyName}
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* Lot Number */}
        <div>
          <label className="block font-medium text-gray-600">Lot Number</label>
          <input
            type="number"
            name="lotNumber"
            value={formData.lotNumber}
            readOnly
            className="w-full mt-1 p-2 border rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
          />
        </div>

        {/* Fabric Type */}
        <div>
          <label className="block font-medium text-gray-600">Fabric Type</label>
          <input
            type="text"
            name="fabricType"
            value={formData.fabricType}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md"
          />
        </div>

        {/* Fabric Quality */}
        <div>
          <label className="block font-medium text-gray-600">
            Fabric Quality
          </label>
          <input
            type="text"
            name="fabricQuality"
            value={formData.fabricQuality}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md"
          />
        </div>

        {/* Comments */}
        <div>
          <label className="block font-medium text-gray-600">Comments</label>
          <input
            type="text"
            name="comments"
            value={formData.comments}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md"
          />
        </div>

        {/* Bulk Entry */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="bulkEntry"
            checked={isBulkEntry}
            onChange={() => setIsBulkEntry(!isBulkEntry)}
          />
          <label htmlFor="bulkEntry" className="text-gray-700">
            Bulk Entry (Total Than & Greige Yards)
          </label>
        </div>

        {isBulkEntry ? (
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div>
              <label className="block font-medium text-gray-600">
                Total Thans
              </label>
              <input
                type="number"
                name="totalThan"
                value={formData.totalThan}
                onChange={handleChange}
                className="w-full mt-1 p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-600">
                Total Greige Yards
              </label>
              <input
                type="number"
                step="0.01"
                name="totalGriege"
                value={formData.totalGriege}
                onChange={handleChange}
                className="w-full mt-1 p-2 border rounded-md"
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block font-medium text-gray-600">
                Thans (Greige Yards)
              </label>
              <div className="space-x-2">
                {[10, 50, 100].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => addMultipleThans(n)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    +{n}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {formData.thans.map((than, index) => (
                <input
                  key={index}
                  type="number"
                  step="0.01"
                  min="0"
                  name="greigeYrd"
                  value={than.greigeYrd}
                  onChange={(e) => handleChange(e, index)}
                  className="p-2 border rounded-md placeholder:text-xs"
                  placeholder={`T-${index + 1}`}
                />
              ))}
            </div>
            <div className="text-right text-gray-700 font-semibold mt-2">
              Total Greige Yards: {totalGreigeYards.toFixed(2)}
            </div>
          </div>
        )}

        {/* Ready to submit */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="check"
            checked={check}
            onChange={() => setCheck(!check)}
          />
          <label htmlFor="check" className="text-gray-700">
            Are you ready to submit?
          </label>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={!check}
          className={`px-6 py-2 rounded-md transition ${
            check
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Submit
        </button>
      </form>
    </div>
  );
}
