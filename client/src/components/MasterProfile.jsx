import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as XLSX from "xlsx";

function MasterProfile() {
  const { masterName } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${import.meta.env.VITE_BASE_URL}/master/profile/${masterName}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch profile data");
        }
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [masterName]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div
          className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4"
          role="alert"
        >
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-4">
        <p className="text-gray-600">No profile data found for {masterName}</p>
      </div>
    );
  }

  // তারিখ ফিল্টার
  const filteredLots = profile.lots.filter((lot) => {
    if (!fromDate && !toDate) return true;
    const lotDate = new Date(lot.DateofReceived);
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;
    return (!from || lotDate >= from) && (!to || lotDate <= to);
  });

  // টোটাল ফিনিশিং
  const totalFinishingYards = filteredLots.reduce((sum, lot) => {
    return (
      sum +
      lot.thans.reduce(
        (lotSum, than) => lotSum + (Number(than.finishingYrd) || 0),
        0
      )
    );
  }, 0);

  // টোটাল গ্রেজ (যদি totalGriege না থাকে তাহলে thans থেকে যোগ করবে)
  const totalGriegeYards = filteredLots.reduce((sum, lot) => {
    const lotGreige = lot.totalGriege
      ? Number(lot.totalGriege)
      : lot.thans.reduce(
          (tSum, than) => tSum + (Number(than.greigeYrd) || 0),
          0
        );
    return sum + lotGreige;
  }, 0);

  // এক্সেল এক্সপোর্ট
  const handleExport = () => {
    const exportData = filteredLots.map((lot) => ({
      "Lot Number": lot.lotNumber,
      "Received Date": lot.DateofReceived,
      "Party Name": lot.partyName,
      "Total Than": lot.totalThan,
      "Total Greige": lot.totalGriege
        ? lot.totalGriege
        : lot.thans.reduce(
            (sum, than) => sum + (Number(than.greigeYrd) || 0),
            0
          ),
      "Total Finishing": lot.thans.reduce(
        (sum, than) => sum + (Number(than.finishingYrd) || 0),
        0
      ),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Master Profile");
    XLSX.writeFile(wb, `${masterName}_profile.xlsx`);
  };

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        {/* হেডার */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-2">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
            Master Profile: {profile.masterName}
          </h2>
          <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
            Back
          </Link>
        </div>

        {/* সারাংশ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-green-200 rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-gray-700">Total Lots</h3>
            <p className="text-3xl font-bold text-green-600">
              {profile.totalLots}
            </p>
          </div>
          <div className="bg-white border border-blue-200 rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-gray-700">Total Received</h3>
            <p className="text-3xl font-bold text-blue-600">
              {totalGriegeYards} yrd
            </p>
          </div>
          <div className="bg-white border border-yellow-200 rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-gray-700">Total Delivered</h3>
            <p className="text-3xl font-bold text-yellow-600">
              {profile.totalDelivered} yrd
            </p>
          </div>
        </div>

        {/* তারিখ ফিল্টার + এক্সপোর্ট */}
        <div className="flex flex-col md:flex-row gap-4 mb-4 items-center">
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700">From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border p-1 rounded"
            />
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700">To:</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border p-1 rounded"
            />
          </div>
          <button
            onClick={handleExport}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
          >
            Export Excel
          </button>
        </div>

        {/* টেবিল */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Lot Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Received Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Party Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total Than
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total Greige
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total Finishing
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLots.map((lot, index) => {
                const lotGreige = lot.totalGriege
                  ? lot.totalGriege
                  : lot.thans.reduce(
                      (sum, than) => sum + (Number(than.greigeYrd) || 0),
                      0
                    );
                const totalThans = lot.thans?.length
                  ? lot.thans.filter((than) => than.greigeYrd !== "PT").length
                  : lot.totalThan;

                const lotFinishing = lot.thans.reduce(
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
                      {lot.partyName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {totalThans}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {lotGreige}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {lotFinishing}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={5} className="px-6 py-3 text-right">
                  Total Greige (Filtered):
                </td>
                <td className="px-6 py-3">{totalGriegeYards}</td>
              </tr>
              <tr className="bg-gray-100 font-semibold">
                <td colSpan={5} className="px-6 py-3 text-right">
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

export default MasterProfile;
