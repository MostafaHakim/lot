// import React, { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";
// import * as XLSX from "xlsx";

// function PartyProfile() {
//   const { partyName } = useParams();
//   const [profile, setProfile] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // Date range states
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");

//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         setLoading(true);
//         const response = await fetch(
//           `${import.meta.env.VITE_BASE_URL}/party/profile/${partyName}`
//         );
//         if (!response.ok) {
//           throw new Error("Failed to fetch profile data");
//         }
//         const data = await response.json();
//         setProfile(data);
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProfile();
//   }, [partyName]);

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="p-4">
//         <div
//           className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4"
//           role="alert"
//         >
//           <p className="font-bold">Error</p>
//           <p>{error}</p>
//         </div>
//       </div>
//     );
//   }

//   if (!profile) {
//     return (
//       <div className="p-4">
//         <p className="text-gray-600">No profile data found for {partyName}</p>
//       </div>
//     );
//   }

//   // Date range filter logic
//   const filteredLots = profile.lots.filter((lot) => {
//     if (!fromDate && !toDate) return true;
//     const lotDate = new Date(lot.DateofReceived);
//     const from = fromDate ? new Date(fromDate) : null;
//     const to = toDate ? new Date(toDate) : null;
//     return (!from || lotDate >= from) && (!to || lotDate <= to);
//   });

//   // Total finishing yards for filtered data
//   const totalFinishingYards = filteredLots.reduce((sum, lot) => {
//     return (
//       sum +
//       lot.thans.reduce((lotSum, than) => {
//         return lotSum + (Number(than.finishingYrd) || 0);
//       }, 0)
//     );
//   }, 0);

//   // Total greige yards for filtered data
//   const totalGreigeYards = filteredLots.reduce((sum, lot) => {
//     if (lot.totalGriege) return sum + Number(lot.totalGriege);
//     return (
//       sum +
//       lot.thans.reduce((tSum, than) => tSum + (Number(than.greigeYrd) || 0), 0)
//     );
//   }, 0);

//   // Export filtered data to Excel
//   const handleExport = () => {
//     const exportData = filteredLots.map((lot) => {
//       const totalThan = lot.totalThan
//         ? Number(lot.totalThan)
//         : lot.thans.length;
//       const totalGreige = lot.totalGriege
//         ? Number(lot.totalGriege)
//         : lot.thans.reduce(
//             (sum, than) => sum + (Number(than.greigeYrd) || 0),
//             0
//           );
//       const totalFinishing = lot.thans.reduce(
//         (sum, than) => sum + (Number(than.finishingYrd) || 0),
//         0
//       );

//       return {
//         "Lot Number": lot.lotNumber,
//         "Received Date": lot.DateofReceived,
//         "Total Than": totalThan,
//         "Total Greige": totalGreige,
//         "Total Finishing": totalFinishing,
//       };
//     });

//     const ws = XLSX.utils.json_to_sheet(exportData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Party Profile");
//     XLSX.writeFile(wb, `${partyName}_profile.xlsx`);
//   };

//   return (
//     <div className="container mx-auto p-4 md:p-6">
//       <div className="bg-white rounded-lg shadow-md p-6 mb-6">
//         {/* Header */}
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-2">
//           <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
//             Party Profile: {profile.partyName}
//           </h2>
//           <div className="flex flex-row item-center justify-end space-x-2">
//             <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
//               Back
//             </Link>
//             <Link
//               to={`/update/${profile.id}`}
//               className="bg-green-500 text-white px-4 py-2 rounded"
//             >
//               Update
//             </Link>
//           </div>
//         </div>
//         <div>
//           <h2>{profile.address}</h2>
//           <h2>
//             Master Name:{" "}
//             <span className="font-bold">{profile.partyMaster}</span>
//           </h2>
//           <h2>
//             Managing Derector:{" "}
//             <span className="font-bold">{profile.ownerMobileNumber}</span>
//           </h2>
//           <h2>
//             Manager:{" "}
//             <span className="font-bold">{profile.managerMobileNumber}</span>
//           </h2>
//         </div>
//         {/* Summary Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
//           <div className="bg-white border border-green-200 rounded-lg p-4 shadow-sm">
//             <h3 className="font-semibold text-gray-700">Total Lots</h3>
//             <p className="text-3xl font-bold text-green-600">
//               {profile.totalLots}
//             </p>
//           </div>
//           <div className="bg-white border border-blue-200 rounded-lg p-4 shadow-sm">
//             <h3 className="font-semibold text-gray-700">Total Received</h3>
//             <p className="text-3xl font-bold text-blue-600">
//               {totalGreigeYards} yrd
//             </p>
//           </div>
//           <div className="bg-white border border-yellow-200 rounded-lg p-4 shadow-sm">
//             <h3 className="font-semibold text-gray-700">Total Delivered</h3>
//             <p className="text-3xl font-bold text-yellow-600">
//               {profile.totalDelivered} yrd
//             </p>
//           </div>
//         </div>

//         {/* Date Filter + Export */}
//         <div className="flex flex-col md:flex-row gap-4 mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <label className="text-sm font-medium text-gray-700">From:</label>
//             <input
//               type="date"
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//               className="border p-1 rounded"
//             />
//           </div>
//           <div className="flex gap-2 items-center">
//             <label className="text-sm font-medium text-gray-700">To:</label>
//             <input
//               type="date"
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//               className="border p-1 rounded"
//             />
//           </div>
//           <button
//             onClick={handleExport}
//             className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
//           >
//             Export Excel
//           </button>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="min-w-full bg-white rounded-lg overflow-hidden">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Lot Number
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Received Date
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Total Than
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Total Greige
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Total Finishing
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {filteredLots.map((lot, index) => {
//                 const totalThan = lot.totalThan
//                   ? Number(lot.totalThan)
//                   : lot.thans.length;

//                 const totalGreige = lot.totalGriege
//                   ? Number(lot.totalGriege)
//                   : lot.thans.reduce(
//                       (sum, than) => sum + (Number(than.greigeYrd) || 0),
//                       0
//                     );

//                 const totalFinishing = lot.thans.reduce(
//                   (sum, than) => sum + (Number(than.finishingYrd) || 0),
//                   0
//                 );

//                 return (
//                   <tr
//                     key={lot._id}
//                     className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
//                   >
//                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                       {lot.lotNumber}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-900">
//                       {lot.DateofReceived}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-500">
//                       {totalThan}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-500">
//                       {totalGreige}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-500">
//                       {totalFinishing}
//                     </td>
//                   </tr>
//                 );
//               })}
//               <tr className="bg-gray-100 font-semibold">
//                 <td colSpan={3} className="px-6 py-3 text-right">
//                   Total Greige (Filtered):
//                 </td>
//                 <td className="px-6 py-3">{totalGreigeYards}</td>
//                 <td></td>
//               </tr>
//               <tr className="bg-gray-100 font-semibold">
//                 <td colSpan={4} className="px-6 py-3 text-right">
//                   Total Finishing (Filtered):
//                 </td>
//                 <td className="px-6 py-3">{totalFinishingYards}</td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default PartyProfile;
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  ArrowLeft,
  FileSpreadsheet,
  Loader2,
  Package,
  Truck,
  ClipboardList,
} from "lucide-react";

function PartyProfile() {
  const { partyName } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Date range states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${import.meta.env.VITE_BASE_URL}/party/profile/${partyName}`
        );
        if (!response.ok) throw new Error("Failed to fetch profile data");
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [partyName]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex justify-center">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md max-w-lg">
          <h3 className="font-bold text-red-700 mb-1">Error</h3>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 text-center text-gray-600">
        No profile data found for <span className="font-bold">{partyName}</span>
      </div>
    );
  }

  // Utilities
  const calcTotalFinishing = (lots) =>
    lots.reduce(
      (sum, lot) =>
        sum +
        lot.thans.reduce(
          (lotSum, than) => lotSum + (Number(than.finishingYrd) || 0),
          0
        ),
      0
    );

  const calcTotalGreige = (lots) =>
    lots.reduce((sum, lot) => {
      if (lot.totalGriege) return sum + Number(lot.totalGriege);
      return (
        sum +
        lot.thans.reduce(
          (tSum, than) => tSum + (Number(than.greigeYrd) || 0),
          0
        )
      );
    }, 0);

  // Date filter
  const filteredLots = profile.lots.filter((lot) => {
    if (!fromDate && !toDate) return true;
    const lotDate = new Date(lot.DateofReceived);
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;
    return (!from || lotDate >= from) && (!to || lotDate <= to);
  });

  const totalFinishingYards = calcTotalFinishing(filteredLots);
  const totalGreigeYards = calcTotalGreige(filteredLots);

  // Export
  const handleExport = () => {
    const exportData = filteredLots.map((lot) => {
      const totalThan = lot.totalThan
        ? Number(lot.totalThan)
        : lot.thans.length;
      const totalGreige = lot.totalGriege
        ? Number(lot.totalGriege)
        : lot.thans.reduce(
            (sum, than) => sum + (Number(than.greigeYrd) || 0),
            0
          );
      const totalFinishing = lot.thans.reduce(
        (sum, than) => sum + (Number(than.finishingYrd) || 0),
        0
      );

      return {
        "Lot Number": lot.lotNumber,
        "Received Date": lot.DateofReceived,
        "Total Than": totalThan,
        "Total Greige": totalGreige,
        "Total Finishing": totalFinishing,
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Party Profile");

    const today = new Date().toISOString().split("T")[0];
    XLSX.writeFile(wb, `${partyName}_profile_${today}.xlsx`);
  };

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-3">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
            Party Profile:{" "}
            <span className="text-blue-600">{profile.partyName}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              to={-1}
              className="flex items-center gap-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
            >
              <ArrowLeft size={16} /> Back
            </Link>
            <Link
              to={`/update/${profile.id}`}
              className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition"
            >
              <ClipboardList size={16} /> Update
            </Link>
          </div>
        </div>

        {/* Details */}
        {/* Details */}
        <div className="grid md:grid-cols-2 gap-3 text-gray-700 mb-6">
          <p>
            <span className="font-semibold">Address:</span> {profile.address}
          </p>
          <p>
            <span className="font-semibold">Master Name:</span>{" "}
            {profile.partyMaster}
          </p>

          {/* Personnel List */}
          <div className="md:col-span-2">
            <span className="font-semibold">Personnel:</span>
            {profile.personnel && profile.personnel.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {profile.personnel.map((person, idx) => (
                  <li
                    key={idx}
                    className="flex flex-wrap gap-4 border p-2 rounded-md bg-gray-50"
                  >
                    <span>
                      <span className="font-semibold">Name:</span>{" "}
                      {person.personName}
                    </span>
                    <span>
                      <span className="font-semibold">Designation:</span>{" "}
                      {person.personDesignation}
                    </span>
                    <span>
                      <span className="font-semibold">Mobile:</span>{" "}
                      {person.personMobileNumber}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 mt-1">No personnel added</p>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="flex items-center gap-3 bg-white border border-green-200 rounded-xl p-4 shadow-sm">
            <Package className="text-green-500" />
            <div>
              <h3 className="text-gray-600">Total Lots</h3>
              <p className="text-2xl font-bold text-green-600">
                {profile.totalLots}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
            <ClipboardList className="text-blue-500" />
            <div>
              <h3 className="text-gray-600">Total Received</h3>
              <p className="text-2xl font-bold text-blue-600">
                {totalGreigeYards} yrd
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white border border-yellow-200 rounded-xl p-4 shadow-sm">
            <Truck className="text-yellow-500" />
            <div>
              <h3 className="text-gray-600">Total Delivered</h3>
              <p className="text-2xl font-bold text-yellow-600">
                {profile.totalDelivered} yrd
              </p>
            </div>
          </div>
        </div>

        {/* Date Filter + Export */}
        <div className="flex flex-col md:flex-row gap-4 mb-4 items-center">
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700">From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border p-2 rounded-lg focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700">To:</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border p-2 rounded-lg focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition"
          >
            <FileSpreadsheet size={18} /> Export Excel
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                {[
                  "Lot Number",
                  "Received Date",
                  "Total Than",
                  "Total Greige",
                  "Total Finishing",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLots.map((lot, index) => {
                const totalThans = lot.thans?.length
                  ? lot.thans.filter((than) => than.greigeYrd !== "PT").length
                  : lot.totalThan;
                const totalGreige = lot.totalGriege
                  ? Number(lot.totalGriege)
                  : lot.thans.reduce(
                      (sum, than) => sum + (Number(than.greigeYrd) || 0),
                      0
                    );
                const totalFinishing = lot.thans.reduce(
                  (sum, than) => sum + (Number(than.finishingYrd) || 0),
                  0
                );

                return (
                  <tr
                    key={lot._id}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {lot.lotNumber}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {lot.DateofReceived}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {totalThans}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {totalGreige}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {totalFinishing}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={3} className="px-6 py-3 text-right">
                  Total Greige (Filtered):
                </td>
                <td className="px-6 py-3">{totalGreigeYards}</td>
                <td></td>
              </tr>
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={4} className="px-6 py-3 text-right">
                  Total Finishing (Filtered):
                </td>
                <td className="px-6 py-3">{totalFinishingYards}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PartyProfile;
