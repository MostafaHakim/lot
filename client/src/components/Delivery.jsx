import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function DeliveryPackingList() {
  const [partySearch, setPartySearch] = useState("");
  const [partySuggestions, setPartySuggestions] = useState([]);
  const [packingLists, setPackingLists] = useState([]);
  const [selectedThans, setSelectedThans] = useState([]);

  const [deliveryUpdates, setDeliveryUpdates] = useState({
    deliveryDate: "",
    deliveryChalanNo: "",
  });

  // Party search
  const searchParties = async (text) => {
    setPartySearch(text);
    if (text.trim() === "") return setPartySuggestions([]);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/party/search?party=${text}`
      );
      setPartySuggestions(res.data || []);
    } catch (err) {
      console.error("Party search failed", err);
    }
  };

  // Fetch packing lists by party
  const fetchPackingListsByParty = async (partyName) => {
    try {
      const res = await axios.get(
        `${
          import.meta.env.VITE_BASE_URL
        }/lot/packinglists?partyName=${partyName}`
      );
      const filtered = res.data.filter((lot) =>
        lot.thans.some(
          (than) =>
            than.pakinglistNo &&
            than.pakinglistNo !== "0" &&
            than.Status !== "Delivered"
        )
      );
      setPackingLists(filtered);
    } catch (err) {
      console.error("Packing list fetch failed", err);
    }
  };

  // Select all thans
  const handleSelectAll = (lotIndex) => {
    const listThans = packingLists[lotIndex].thans;
    const listThanIds = listThans.map((t) => t._id);
    const allSelected = listThanIds.every((id) => selectedThans.includes(id));
    if (allSelected) {
      setSelectedThans((prev) =>
        prev.filter((id) => !listThanIds.includes(id))
      );
    } else {
      setSelectedThans((prev) => [...prev, ...listThanIds]);
    }
  };

  // Submit update
  const handleUpdate = async () => {
    if (selectedThans.length === 0) return alert("No than selected!");

    // নির্বাচিত থানগুলোর লট নম্বর বের করো
    const selectedLotNumbers = packingLists
      .filter((lot) =>
        lot.thans.some((than) => selectedThans.includes(than._id))
      )
      .map((lot) => lot.lotNumber);

    const payload = {
      lotNumbers: selectedLotNumbers,
      thanIds: selectedThans,
      updates: {
        deliveryDate: deliveryUpdates.deliveryDate,
        deliveryChalanNo: deliveryUpdates.deliveryChalanNo,
        Status: "Delivered",
      },
    };

    try {
      await axios.put(
        `${import.meta.env.VITE_BASE_URL}/lot/thanupdate`,
        payload
      );
      alert("Updated to Delivered");
      setPackingLists([]);
      setSelectedThans([]);
      setDeliveryUpdates({ deliveryDate: "", deliveryChalanNo: "" });
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update");
    }
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex justify-end mb-4">
        <Link
          className="py-2 px-8 bg-sky-500 text-white rounded-xl shadow-md"
          to="/"
        >
          Back
        </Link>
      </div>

      <h2 className="text-2xl font-bold mb-4">Packing List Delivery</h2>

      {/* Party Search */}
      <div className="mb-4">
        <input
          type="text"
          value={partySearch}
          onChange={(e) => searchParties(e.target.value)}
          placeholder="Search Party..."
          className="border p-2 rounded w-full"
          list="partySuggestions"
        />
        <datalist id="partySuggestions">
          {partySuggestions.map((p) => (
            <option key={p._id} value={p.partyName} />
          ))}
        </datalist>
        <button
          onClick={() => fetchPackingListsByParty(partySearch)}
          className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
        >
          Select Party
        </button>
      </div>

      {/* Delivery Info */}
      {packingLists.length > 0 && (
        <div className="border p-4 rounded mb-4">
          <h3 className="font-semibold mb-2">Delivery Info</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Delivery Date</label>
              <input
                type="date"
                value={deliveryUpdates.deliveryDate}
                onChange={(e) =>
                  setDeliveryUpdates((prev) => ({
                    ...prev,
                    deliveryDate: e.target.value,
                  }))
                }
                className="border p-2 rounded w-full"
              />
            </div>
            <div>
              <label>Delivery Chalan No</label>
              <input
                type="text"
                value={deliveryUpdates.deliveryChalanNo}
                onChange={(e) =>
                  setDeliveryUpdates((prev) => ({
                    ...prev,
                    deliveryChalanNo: e.target.value,
                  }))
                }
                className="border p-2 rounded w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Packing Lists & Thans */}
      {packingLists.map((lot, index) => (
        <div key={lot._id} className="border p-4 rounded mb-4">
          <h4 className="font-semibold">
            Lot {lot.lotNumber} — {lot.partyName}
          </h4>
          <div className="flex items-center gap-2 mb-2">
            <input type="checkbox" onChange={() => handleSelectAll(index)} />
            <span>Select All</span>
          </div>
          {lot.thans.map((than) => (
            <div key={than._id} className="flex gap-2 mb-1">
              <input
                type="checkbox"
                checked={selectedThans.includes(than._id)}
                onChange={() =>
                  setSelectedThans((prev) =>
                    prev.includes(than._id)
                      ? prev.filter((id) => id !== than._id)
                      : [...prev, than._id]
                  )
                }
              />
              <span className="flex-1">
                {than.greigeYrd} — {than.Status} — Packing List:{" "}
                {than.pakinglistNo}
              </span>
            </div>
          ))}
        </div>
      ))}

      {packingLists.length > 0 && (
        <button
          onClick={handleUpdate}
          className="bg-green-600 text-white px-6 py-2 rounded"
        >
          Update to Delivered
        </button>
      )}
    </div>
  );
}

export default DeliveryPackingList;
