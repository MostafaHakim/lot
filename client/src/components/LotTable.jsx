import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";

const Spinner = () => (
  <div className="flex justify-center items-center p-10">
    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    <p className="ml-3 text-gray-700">Loading lots...</p>
  </div>
);

export default function LotTable() {
  const [lots, setLots] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lotsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${import.meta.env.VITE_BASE_URL}/lot`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Network response was not ok");
        }
        return res.json();
      })
      .then((data) => {
        const sorted = [...data].sort((a, b) => b.lotNumber - a.lotNumber);
        setLots(sorted);
      })
      .catch((err) => {
        console.error("Error fetching lots:", err);
        setError("Failed to fetch lots. Please try again later.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredLots = lots.filter(
    (lot) =>
      lot.lotNumber
        .toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      lot.partyName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastLot = currentPage * lotsPerPage;
  const indexOfFirstLot = indexOfLastLot - lotsPerPage;
  const paginatedLots = filteredLots.slice(indexOfFirstLot, indexOfLastLot);
  const totalPages = Math.ceil(filteredLots.length / lotsPerPage);

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev > 1 ? prev - 1 : prev));
  };
  const handleNextPage = () => {
    setCurrentPage((prev) => (prev < totalPages ? prev + 1 : prev));
  };

  const exportToExcel = () => {
    const headers = [
      "Party Name",
      "Received Date",
      "Party's Chalan",
      "Lot No",
      "Fabric Type",
      "Fabric Quality",
      "Greige Yrd",
      "Finishing Yrd",
      "Color",
      "Packing List",
      "Delivery Date",
      "Delivery Chalan",
      "Folding Date",
      "Folding Shift",
      "Dyeing Date",
      "Dyeing Shift",
      "Machine",
      "Batch",
      "Master",
      "Comments",
      "Status",
    ];

    const exportData = filteredLots.flatMap((lot) =>
      lot.thans?.length
        ? lot.thans.map((than) => [
            lot.partyName,
            lot.DateofReceived,
            lot.PartysChalanNo,
            lot.lotNumber,
            lot.fabricType,
            lot.fabricQuality,
            than.greigeYrd,
            than.finishingYrd,
            than.color,
            than.pakinglistNo,
            than.deliveryDate,
            than.deliveryChalanNo,
            than.dateOfFolding,
            than.foldingShift,
            than.dateOfDyeing,
            than.shiftOfDyeing,
            than.machineNo,
            than.batchNo,
            lot.masterName,
            lot.comments,
            than.Status,
          ])
        : [
            [
              lot.partyName,
              lot.DateofReceived,
              lot.PartysChalanNo,
              lot.lotNumber,
              lot.fabricType,
              lot.fabricQuality,
              `Bulk Entry - ${lot.totalGriege}`,
              "",
              "",
              "",
              `Total Than: ${lot.totalThan}`,
              "",
              "",
              "",
              "",
              "",
              "",
              "",
              lot.masterName,
              lot.comments,
              "",
            ],
          ]
    );

    const ws = XLSX.utils.aoa_to_sheet([headers, ...exportData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Lots");
    XLSX.writeFile(wb, "Filtered_Lots.xlsx");
  };

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 bg-red-100 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      <div className="bg-white p-4 rounded-lg shadow-md">
        {/* Header: Title, Search, and Export */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Lot Management</h1>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search Lot or Party..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              onClick={exportToExcel}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              Export
            </button>
          </div>
          <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
            Back
          </Link>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                {[
                  "Party Name",
                  "Received Date",
                  "Party's Chalan",
                  "Lot No",
                  "Fabric Type",
                  "Fabric Quality",
                  "Greige Yrd",
                  "Finishing Yrd",
                  "Color",
                  "Packing List",
                  "Status",
                  "Delivery Date",
                  "Delivery Chalan",
                  "Folding Date",
                  "Folding Shift",
                  "Dyeing Date",
                  "Dyeing Shift",
                  "Machine",
                  "Batch",
                  "Master",
                  "Comments",
                ].map((header) => (
                  <th key={header} scope="col" className="px-4 py-3">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedLots.length > 0 ? (
                paginatedLots.map((lot, i) =>
                  lot.thans && lot.thans.length > 0 ? (
                    lot.thans.map((than, j) => (
                      <tr
                        key={`${i}-${j}`}
                        className="bg-white border-b hover:bg-gray-50"
                      >
                        <td className="px-4 py-2">{lot.partyName}</td>
                        <td className="px-4 py-2">{lot.DateofReceived}</td>
                        <td className="px-4 py-2">{lot.PartysChalanNo}</td>
                        <td className="px-4 py-2 font-medium text-gray-900">
                          {lot.lotNumber}
                        </td>
                        <td className="px-4 py-2">{lot.fabricType}</td>
                        <td className="px-4 py-2">{lot.fabricQuality}</td>
                        <td className="px-4 py-2">{than.greigeYrd}</td>
                        <td className="px-4 py-2">{than.finishingYrd}</td>
                        <td className="px-4 py-2">{than.color}</td>
                        <td className="px-4 py-2">{than.pakinglistNo}</td>
                        <td className="px-4 py-2">{than.Status}</td>
                        <td className="px-4 py-2">{than.deliveryDate}</td>
                        <td className="px-4 py-2">{than.deliveryChalanNo}</td>
                        <td className="px-4 py-2">{than.dateOfFolding}</td>
                        <td className="px-4 py-2">{than.foldingShift}</td>
                        <td className="px-4 py-2">{than.dateOfDyeing}</td>
                        <td className="px-4 py-2">{than.shiftOfDyeing}</td>
                        <td className="px-4 py-2">{than.machineNo}</td>
                        <td className="px-4 py-2">{than.batchNo}</td>
                        <td className="px-4 py-2">{lot.masterName}</td>
                        <td className="px-4 py-2">{lot.comments}</td>
                      </tr>
                    ))
                  ) : (
                    <tr key={i} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-4 py-2">{lot.partyName}</td>
                      <td className="px-4 py-2">{lot.DateofReceived}</td>
                      <td className="px-4 py-2">{lot.PartysChalanNo}</td>
                      <td className="px-4 py-2 font-medium text-gray-900">
                        {lot.lotNumber}
                      </td>
                      <td className="px-4 py-2">{lot.fabricType}</td>
                      <td className="px-4 py-2">{lot.fabricQuality}</td>
                      <td
                        colSpan={15}
                        className="px-4 py-2 text-center text-gray-500"
                      >
                        Bulk Entry: {lot.totalGriege} yrd, Total Thans:{" "}
                        {lot.totalThan}
                      </td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td colSpan="21" className="text-center py-10 text-gray-500">
                    No lots found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-700">
              Page <span className="font-semibold">{currentPage}</span> of{" "}
              <span className="font-semibold">{totalPages}</span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
