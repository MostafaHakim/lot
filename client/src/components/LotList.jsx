import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import * as XLSX from "xlsx";

const LotList = () => {
  const [lots, setLots] = useState([]);
  const [searchLot, setSearchLot] = useState("");
  const [filteredLots, setFilteredLots] = useState([]);

  useEffect(() => {
    const fetchLots = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/lot`
        );

        const sortedLots = response.data.sort((a, b) => {
          const numA = Number(a.lotNumber);
          const numB = Number(b.lotNumber);
          return numB - numA;
        });

        setLots(sortedLots);
        setFilteredLots(sortedLots);
      } catch (error) {
        console.error("Error fetching lots:", error);
      }
    };

    fetchLots();
  }, []);

  // Search filter effect
  useEffect(() => {
    if (searchLot.trim() === "") {
      setFilteredLots(lots);
    } else {
      setFilteredLots(
        lots.filter((lot) =>
          String(lot.lotNumber).toLowerCase().includes(searchLot.toLowerCase())
        )
      );
    }
  }, [searchLot, lots]);

  const exportToExcel = () => {
    if (filteredLots.length === 0) {
      alert("No data to export!");
      return;
    }

    const exportData = filteredLots.map((lot) => {
      const safeNumber = (val) => {
        const num = parseFloat(val);
        return isNaN(num) ? 0 : num;
      };

      const totalThan = lot.totalThan || lot.thans?.length || 0;
      const totalGriege =
        lot.totalGriege ||
        lot.thans?.reduce((sum, than) => sum + safeNumber(than.greigeYrd), 0);

      const deliveredThans =
        lot.thans?.filter((than) => safeNumber(than.finishingYrd) > 0) || [];
      const deliveredThanCount = deliveredThans.length;
      const deliveredGriege = deliveredThans.reduce(
        (sum, than) => sum + safeNumber(than.greigeYrd),
        0
      );

      const finishingGriege = deliveredThans.reduce(
        (sum, than) => sum + safeNumber(than.finishingYrd),
        0
      );

      return {
        "Lot Number": lot.lotNumber,
        "Date Received": lot.DateofReceived,
        "Party Name": lot.partyName,
        Type: lot.fabricType,
        Quality: lot.fabricQuality,
        "Received Than": totalThan,
        "Received Griege": totalGriege,
        "Delivered Than": deliveredThanCount,
        "Delivered Griege": deliveredGriege,
        "Finishing Griege": finishingGriege,
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Lots");
    XLSX.writeFile(workbook, "Lots.xlsx");
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="w-full flex items-center justify-between mb-4">
        <h1 className="text-3xl font-bold text-gray-800">All Lots</h1>
        {/* Search Input */}
        <div className="">
          <input
            type="text"
            placeholder="Search by Lot Number..."
            value={searchLot}
            onChange={(e) => setSearchLot(e.target.value)}
            className="border rounded-lg px-2 py-1 w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportToExcel}
            className="py-2 px-6 bg-green-500 text-white rounded-xl shadow-md"
          >
            Export to Excel
          </button>
          <Link
            className="py-2 px-8 bg-sky-500 text-white rounded-xl shadow-md"
            to="/"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-4 py-3">Lot Number</th>
              <th className="px-4 py-3">Date Received</th>
              <th className="px-4 py-3">Party Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Quality</th>
              <th className="px-4 py-3">Received Than</th>
              <th className="px-4 py-3">Received Griege</th>
              <th className="px-4 py-3">Delivered Than</th>
              <th className="px-4 py-3">Delivered Griege</th>
              <th className="px-4 py-3">Finishing Griege</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLots.map((lot) => {
              const safeNumber = (val) => {
                const num = parseFloat(val);
                return isNaN(num) ? 0 : num;
              };

              const totalThans = lot.thans?.length
                ? lot.thans.filter((than) => than.greigeYrd !== "PT").length
                : lot.totalThan;
              const totalGriege =
                lot.totalGriege ||
                lot.thans?.reduce(
                  (sum, than) => sum + safeNumber(than.greigeYrd),
                  0
                );

              const deliveredThans =
                lot.thans?.filter(
                  (than) => safeNumber(than.finishingYrd) > 0
                ) || [];

              const deliveredThanCount = deliveredThans.length;
              const deliveredGriege = deliveredThans.reduce(
                (sum, than) => sum + safeNumber(than.greigeYrd),
                0
              );

              const finishingGriege = deliveredThans.reduce(
                (sum, than) => sum + safeNumber(than.finishingYrd),
                0
              );

              return (
                <tr key={lot._id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{lot.lotNumber}</td>
                  <td className="px-4 py-2">{lot.DateofReceived}</td>
                  <td className="px-4 py-2">{lot.partyName}</td>
                  <td className="px-4 py-2">{lot.fabricType}</td>
                  <td className="px-4 py-2">{lot.fabricQuality}</td>
                  <td className="px-4 py-2">{totalThans}</td>
                  <td className="px-4 py-2">{totalGriege}</td>
                  <td className="px-4 py-2">{deliveredThanCount}</td>
                  <td className="px-4 py-2">{deliveredGriege}</td>
                  <td className="px-4 py-2">{finishingGriege}</td>
                  <td className="px-4 py-2">
                    <Link
                      to={`/lot/${lot.lotNumber}`}
                      className="text-indigo-600 hover:underline"
                    >
                      View Profile
                    </Link>
                  </td>
                </tr>
              );
            })}
            {filteredLots.length === 0 && (
              <tr>
                <td colSpan="11" className="text-center text-gray-500 py-4">
                  No lots found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LotList;
