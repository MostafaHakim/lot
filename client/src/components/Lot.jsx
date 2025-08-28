import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const Lot = () => {
  const { lotNumber } = useParams();
  const [lot, setLot] = useState(null);

  useEffect(() => {
    const fetchLot = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/lot/${lotNumber}`
        );
        setLot(response.data);
      } catch (error) {
        console.error("Error fetching lot:", error);
      }
    };

    fetchLot();
  }, [lotNumber]);

  if (!lot) {
    return (
      <div className="text-center text-gray-500 mt-10">
        Loading lot profile...
      </div>
    );
  }

  // Summary calculations

  const totalThans = lot.thans?.length
    ? lot.thans.filter((than) => than.greigeYrd !== "PT").length
    : lot.totalThan;

  const totalGreigeYards = lot.thans.length
    ? lot.thans.reduce((sum, than) => sum + (Number(than.greigeYrd) || 0), 0)
    : lot.totalGriege;

  const totalFinishingYards = lot.thans.reduce(
    (sum, than) => sum + (Number(than.finishingYrd) || 0),
    0
  );
  const totalDeliveredThans = lot.thans.reduce((count, than) => {
    const finishing = Number(than.finishingYrd);
    return finishing > 0 ? count + 1 : count;
  }, 0);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="w-full flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Lot Profile</h1>
        <Link
          className="py-2 px-8 bg-sky-500 text-white rounded-xl shadow-md"
          to="/alllots"
        >
          Back
        </Link>
      </div>
      {/* Lot Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white shadow rounded-lg p-6 mb-6">
        <div>
          <p className="text-gray-500">Lot Number</p>
          <p className="text-lg font-semibold text-gray-800">{lot.lotNumber}</p>
        </div>
        <div>
          <p className="text-gray-500">Party Name</p>
          <p className="text-lg font-semibold text-gray-800">{lot.partyName}</p>
        </div>
        <div>
          <p className="text-gray-500">Master Name</p>
          <p className="text-lg font-semibold text-gray-800">
            {lot.masterName}
          </p>
        </div>
        <div>
          <p className="text-gray-500">Date of Received</p>
          <p className="text-lg font-semibold text-gray-800">
            {lot.DateofReceived}
          </p>
        </div>
        <div>
          <p className="text-gray-500">Fabric Type</p>
          <p className="text-lg font-semibold text-gray-800">
            {lot.fabricType}
          </p>
        </div>
        <div>
          <p className="text-gray-500">Fabric Quality</p>
          <p className="text-lg font-semibold text-gray-800">
            {lot.fabricQuality}
          </p>
        </div>
      </div>
      {/* Summary Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white shadow rounded-lg p-4 text-center">
          <p className="text-gray-500">Total Thans</p>
          <p className="text-xl font-bold text-gray-800">{totalThans}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4 text-center">
          <p className="text-gray-500">Total Greige Yards</p>
          <p className="text-xl font-bold text-gray-800">{totalGreigeYards}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4 text-center">
          <p className="text-gray-500">Total Delivered Thans</p>
          <p className="text-xl font-bold text-gray-800">
            {totalDeliveredThans}
          </p>
        </div>
        <div className="bg-white shadow rounded-lg p-4 text-center">
          <p className="text-gray-500">Total Finishing Yards</p>
          <p className="text-xl font-bold text-gray-800">
            {totalFinishingYards}
          </p>
        </div>
      </div>
      {/* Thans Table */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-700">SL</th>
              <th className="px-4 py-3 font-medium text-gray-700">
                Greige Yrd
              </th>
              <th className="px-4 py-3 font-medium text-gray-700">
                Finishing Yrd
              </th>
              <th className="px-4 py-3 font-medium text-gray-700">Color</th>
              <th className="px-4 py-3 font-medium text-gray-700">Status</th>
              <th className="px-4 py-3 font-medium text-gray-700">
                Delivery Date
              </th>
              <th className="px-4 py-3 font-medium text-gray-700">Folding</th>
              <th className="px-4 py-3 font-medium text-gray-700">Dyeing</th>
              <th className="px-4 py-3 font-medium text-gray-700">
                Machine No
              </th>
              <th className="px-4 py-3 font-medium text-gray-700">Batch No</th>
              <th className="px-4 py-3 font-medium text-gray-700">Chalan No</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {lot.thans.map((than, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-4 py-2">{index + 1}.</td>
                <td className="px-4 py-2">{than.greigeYrd}</td>
                <td className="px-4 py-2">{than.finishingYrd}</td>
                <td className="px-4 py-2">{than.color}</td>
                <td className="px-4 py-2">{than.Status}</td>
                <td className="px-4 py-2">{than.deliveryDate || "-"}</td>
                <td className="px-4 py-2">
                  {than.dateOfFolding
                    ? `${than.dateOfFolding} (${than.foldingShift})`
                    : "-"}
                </td>
                <td className="px-4 py-2">
                  {than.dateOfDyeing
                    ? `${than.dateOfDyeing} (${than.shiftOfDyeing})`
                    : "-"}
                </td>
                <td className="px-4 py-2">{than.machineNo || "-"}</td>
                <td className="px-4 py-2">{than.batchNo || "-"}</td>
                <td className="px-4 py-2">{than.deliveryChalanNo || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Lot;
