import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Status() {
  // State management
  const [lotNumber, setLotNumber] = useState("");
  const [lotData, setLotData] = useState(null);
  const [selectedThans, setSelectedThans] = useState([]);
  const [category, setCategory] = useState("");
  const [splitMode, setSplitMode] = useState(false);
  const [thanToSplit, setThanToSplit] = useState(null);
  const [splitCount, setSplitCount] = useState(1);
  const [splittingThans, setSplittingThans] = useState([]);
  const [colorOptions, setColorOptions] = useState([]);
  const [filterText, setFilterText] = useState("");

  // Category-wise update fields
  const [updatesByCategory, setUpdatesByCategory] = useState({
    Dyeing: {
      dateOfDyeing: "",
      shiftOfDyeing: "",
      machineNo: "",
      batchNo: "",
    },
    Folding: {
      dateOfFolding: "",
      foldingShift: "",
    },
    PackingList: {
      pakinglistNo: "",
      color: "",
      thanUpdates: {},
    },
  });

  // Field configurations for each category
  const categoryFields = {
    Dyeing: ["dateOfDyeing", "shiftOfDyeing", "machineNo", "batchNo"],
    Folding: ["dateOfFolding", "foldingShift"],
    PackingList: ["pakinglistNo"],
  };

  // Fetch lot data
  const fetchLot = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/lot/lotstatus?lotNumber=${lotNumber}`
      );
      setLotData(res.data);
      resetSelectionStates();
    } catch (err) {
      console.error("Error fetching lot:", err);
      alert("Lot not found");
    }
  };

  // Fetch available colors
  const fetchColors = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/color`);
      setColorOptions(res.data || []);
    } catch (err) {
      console.error("Failed to fetch colors", err);
    }
  };

  // Reset selection states
  const resetSelectionStates = () => {
    setSelectedThans([]);
    setSplitMode(false);
    setThanToSplit(null);
  };

  // Handle category change
  useEffect(() => {
    if (category === "PackingList") {
      fetchColors();
    }
    resetSelectionStates();
  }, [category]);

  // Than selection handlers
  const handleThanSelect = (id) => {
    if (splitMode) return;
    setSelectedThans((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (filteredThans.length === selectedThans.length) {
      setSelectedThans([]);
    } else {
      setSelectedThans(filteredThans.map((than) => than._id));
    }
  };

  // Input change handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatesByCategory((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [name]: value,
      },
    }));
  };

  const handleThanFinishingYardChange = (thanId, value) => {
    setUpdatesByCategory((prev) => ({
      ...prev,
      PackingList: {
        ...prev.PackingList,
        thanUpdates: {
          ...prev.PackingList.thanUpdates,
          [thanId]: {
            finishingYrd: value,
          },
        },
      },
    }));
  };

  // Update than status
  const handleUpdate = async () => {
    if (!category) return alert("Please select a category!");

    if (category === "PackingList") {
      // Packing List এর জন্য শুধু যেগুলোতে finishingYrd দেওয়া হয়েছে, সেগুলো আপডেট হবে
      const thanUpdatesWithValues = Object.entries(
        updatesByCategory.PackingList.thanUpdates || {}
      )
        .filter(
          ([id, update]) =>
            update.finishingYrd && Number(update.finishingYrd) > 0
        )
        .reduce((obj, [id, update]) => ({ ...obj, [id]: update }), {});

      const thanIdsToUpdate = Object.keys(thanUpdatesWithValues);

      if (thanIdsToUpdate.length === 0) {
        return alert(
          "Please enter finishing yards for at least one than to update."
        );
      }

      const payload = {
        lotNumber: lotData.lotNumber,
        thanIds: thanIdsToUpdate,
        updates: {
          ...updatesByCategory.PackingList,
          Status: "Ready for delivery",
        },
        thanUpdates: thanUpdatesWithValues,
      };

      try {
        await axios.put(
          `${import.meta.env.VITE_BASE_URL}/lot/thanupdate`,
          payload
        );
        alert("Updated successfully");
        fetchLot();
        setUpdatesByCategory({
          Dyeing: {
            dateOfDyeing: "",
            shiftOfDyeing: "",
            machineNo: "",
            batchNo: "",
          },
          Folding: {
            dateOfFolding: "",
            foldingShift: "",
          },
          PackingList: {
            pakinglistNo: "",
            color: "",
            thanUpdates: {},
          },
        });
      } catch (err) {
        console.error("Update failed:", err);
        alert("Failed to update");
      }
    } else {
      // অন্য সব ক্যাটাগরির জন্য আগের মতোই কাজ করবে
      if (selectedThans.length === 0) return alert("No than selected!");

      const updates = {
        ...updatesByCategory[category],
        Status: category,
      };

      const payload = {
        lotNumber: lotData.lotNumber,
        thanIds: selectedThans,
        updates,
      };

      try {
        await axios.put(
          `${import.meta.env.VITE_BASE_URL}/lot/thanupdate`,
          payload
        );
        alert("Updated successfully");
        fetchLot();
      } catch (err) {
        console.error("Update failed:", err);
        alert("Failed to update");
      }
    }
  };

  // Than splitting functionality
  const handleSplitThan = (than) => {
    setThanToSplit(than);
    setSplitMode(true);
    setSplitCount(1);
    setSplittingThans([
      {
        finishingYrd: "",
        color: updatesByCategory.PackingList.color || "",
        pakinglistNo: updatesByCategory.PackingList.pakinglistNo || "",
      },
    ]);
  };

  const handleSplitCountChange = (e) => {
    const count = parseInt(e.target.value) || 1;
    setSplitCount(count);
    setSplittingThans(
      Array(count)
        .fill()
        .map(
          (_, i) =>
            splittingThans[i] || {
              finishingYrd: "",
              color: updatesByCategory.PackingList.color || "",
              pakinglistNo: updatesByCategory.PackingList.pakinglistNo || "",
            }
        )
    );
  };

  const handleSplitPartChange = (index, field, value) => {
    const newParts = [...splittingThans];
    newParts[index] = { ...newParts[index], [field]: value };
    setSplittingThans(newParts);
  };

  const confirmSplit = async () => {
    if (!thanToSplit) return;

    try {
      // First mark original than as splited
      await axios.put(`${import.meta.env.VITE_BASE_URL}/lot/thanupdate`, {
        lotNumber: lotData.lotNumber,
        thanIds: [thanToSplit._id],
        updates: { Status: "Splited" },
      });

      // Then create split parts
      const payload = {
        lotNumber: lotData.lotNumber,
        originalThanId: thanToSplit._id,
        splitParts: splittingThans.map((part) => ({
          greigeYrd: "PT",
          finishingYrd: part.finishingYrd,
          color: part.color,
          pakinglistNo: part.pakinglistNo,
          Status: "Spilt",
          originalThanId: thanToSplit._id,
        })),
      };

      await axios.post(
        `${import.meta.env.VITE_BASE_URL}/lot/splitthan`,
        payload
      );
      alert("Than split successfully");
      fetchLot();
      setSplitMode(false);
      setThanToSplit(null);
    } catch (err) {
      console.error("Error splitting than:", err);
      alert("Failed to split than");
    }
  };

  const cancelSplit = () => {
    setSplitMode(false);
    setThanToSplit(null);
  };

  // Filter and calculate totals
  const filteredThans = lotData?.thans
    // ১. প্রথমে 'Delivered' স্ট্যাটাসের সব থান বাদ দেওয়া হয়েছে
    ?.filter((than) => than.Status !== "Delivered")
    // ২. এরপর প্রতিটি ক্যাটাগরির জন্য আলাদা ফিল্টার করা হয়েছে
    ?.filter((than) => {
      if (category === "PackingList") {
        // PackingList এর জন্য 'Ready for delivery' ও দেখাবে না
        return than.Status !== "Ready for delivery";
      }
      // অন্য ক্যাটাগরির ক্ষেত্রে, যে ক্যাটাগরি সিলেক্ট করা, সেই স্ট্যাটাসের থান দেখাবে না
      return than.Status !== category;
    })
    // ৩. টেক্সট দিয়ে সার্চ করার ফিল্টার
    ?.filter((than) =>
      filterText
        ? `${than.greigeYrd} ${than.Status}`
            .toLowerCase()
            .includes(filterText.toLowerCase())
        : true
    )
    // ৪. সিলেক্ট করা থানগুলোকে টেবিলের উপরে দেখানোর জন্য সর্ট করা হয়েছে
    ?.sort((a, b) => {
      const aIsSelected = selectedThans.includes(a._id);
      const bIsSelected = selectedThans.includes(b._id);
      return bIsSelected - aIsSelected; // boolean subtraction trick for sorting
    });

  const totalSelectedYards = lotData?.thans
    ?.filter((than) => selectedThans.includes(than._id))
    ?.reduce((sum, than) => sum + (Number(than.greigeYrd) || 0), 0);

  const totalFinishingYards =
    category === "PackingList"
      ? Object.values(updatesByCategory.PackingList.thanUpdates || {}).reduce(
          (sum, than) => sum + (Number(than.finishingYrd) || 0),
          0
        )
      : 0;

  // Check if the typed color is new
  const typedColor = updatesByCategory.PackingList.color;
  const isNewColor =
    typedColor &&
    !colorOptions.some(
      (c) => c.colorName.toLowerCase() === typedColor.toLowerCase()
    );

  // Function to handle adding a new color to the database
  const handleAddNewColor = async () => {
    if (!isNewColor) return; // Safety check

    try {
      // Assuming your backend endpoint to add a color is POST /color
      await axios.post(`${import.meta.env.VITE_BASE_URL}/color`, {
        colorName: typedColor,
      });
      alert(`New color "${typedColor}" added successfully!`);
      fetchColors(); // Refresh the color list to include the new one
    } catch (err) {
      console.error("Failed to add new color", err);
      alert("Failed to add new color. It might already exist.");
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Lot Status</h2>
        <Link to="/" className="bg-sky-500 text-white px-4 py-2 rounded">
          Back
        </Link>
      </div>

      {/* Lot Search Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter Lot Number"
            value={lotNumber}
            onChange={(e) => setLotNumber(e.target.value)}
            className="border p-2 rounded flex-1"
          />
          <button
            onClick={fetchLot}
            className="bg-blue-600 text-white px-6 py-2 rounded"
          >
            Search
          </button>
        </div>

        {/* Lot Information */}
        {lotData && (
          <>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="font-semibold">Lot Number:</p>
                <p>{lotData.lotNumber}</p>
              </div>
              <div>
                <p className="font-semibold">Party Name:</p>
                <p>{lotData.partyName}</p>
              </div>
            </div>

            {/* Category Selection */}
            <div className="mb-6">
              <label className="block font-medium mb-2">Select Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border p-2 rounded w-full"
              >
                <option value="">Select Category</option>
                <option value="Dyeing">Dyeing</option>
                <option value="Folding">Folding</option>
                <option value="PackingList">Packing List</option>
              </select>
            </div>

            {/* Update Form */}
            {category && (
              <div className="border p-4 rounded shadow mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  Update Selected Thans
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {category === "PackingList" && (
                    <div className="col-span-2">
                      <label className="block text-sm font-medium mb-1">
                        Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Type to search or add color"
                          value={updatesByCategory.PackingList.color}
                          onChange={(e) =>
                            setUpdatesByCategory((prev) => ({
                              ...prev,
                              PackingList: {
                                ...prev.PackingList,
                                color: e.target.value,
                              },
                            }))
                          }
                          className="border p-2 rounded w-full"
                          list="colorSuggestions"
                        />
                        <datalist id="colorSuggestions">
                          {colorOptions.map((color) => (
                            <option key={color._id} value={color.colorName} />
                          ))}
                        </datalist>

                        {/* This button will appear only for a new color */}
                        {isNewColor && (
                          <button
                            type="button"
                            onClick={handleAddNewColor}
                            className="bg-green-500 text-white px-3 py-2 rounded whitespace-nowrap"
                          >
                            Add New
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {categoryFields[category]?.map((field) => (
                    <div key={field}>
                      <label className="block text-sm font-medium mb-1">
                        {field.replace(/([A-Z])/g, " $1").trim()}
                      </label>
                      <input
                        type={
                          field.toLowerCase().includes("date") ? "date" : "text"
                        }
                        name={field}
                        value={updatesByCategory[category][field] || ""}
                        onChange={handleInputChange}
                        className="border p-2 rounded w-full"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleUpdate}
                  className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
                  disabled={splitMode}
                >
                  Update
                </button>
              </div>
            )}

            {/* Thans List */}
            {category && (
              <div className="border p-4 rounded shadow">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold">Eligible Thans</h3>
                  <input
                    type="text"
                    placeholder="Search thans..."
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="border p-2 rounded"
                    disabled={splitMode}
                  />
                </div>

                {/* Split Form */}
                {splitMode && thanToSplit && (
                  <div className="border p-4 rounded-lg bg-gray-50 mb-6">
                    <h3 className="font-semibold mb-4">
                      Splitting Than: {thanToSplit.greigeYrd} yards
                    </h3>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block mb-1">Number of Parts</label>
                        <input
                          type="number"
                          min="1"
                          value={splitCount}
                          onChange={handleSplitCountChange}
                          className="border p-2 rounded w-full"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {splittingThans.map((part, index) => (
                        <div
                          key={index}
                          className="bg-white p-4 rounded border"
                        >
                          <h4 className="font-medium mb-3">Part {index + 1}</h4>
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <label className="block mb-1">
                                Finishing Yards
                              </label>
                              <input
                                type="number"
                                value={part.finishingYrd}
                                onChange={(e) =>
                                  handleSplitPartChange(
                                    index,
                                    "finishingYrd",
                                    e.target.value
                                  )
                                }
                                className="border p-2 rounded w-full"
                              />
                            </div>
                            <div>
                              <label className="block mb-1">Color</label>
                              <input
                                type="text"
                                value={part.color}
                                onChange={(e) =>
                                  handleSplitPartChange(
                                    index,
                                    "color",
                                    e.target.value
                                  )
                                }
                                className="border p-2 rounded w-full"
                              />
                            </div>
                            <div>
                              <label className="block mb-1">
                                Packing List No
                              </label>
                              <input
                                type="text"
                                value={part.pakinglistNo}
                                onChange={(e) =>
                                  handleSplitPartChange(
                                    index,
                                    "pakinglistNo",
                                    e.target.value
                                  )
                                }
                                className="border p-2 rounded w-full"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={cancelSplit}
                        className="bg-gray-500 text-white px-4 py-2 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmSplit}
                        className="bg-green-600 text-white px-4 py-2 rounded"
                      >
                        Confirm Split
                      </button>
                    </div>
                  </div>
                )}

                {/* Thans Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full border">
                    <thead className="bg-gray-100">
                      <tr>
                        {/* Packing List ক্যাটাগরি ছাড়া অন্য সব ক্ষেত্রে চেকবক্স দেখাবে */}
                        {category !== "PackingList" && (
                          <th className="px-4 py-2 text-left border">
                            <input
                              type="checkbox"
                              checked={
                                filteredThans?.length > 0 &&
                                filteredThans.length === selectedThans.length
                              }
                              onChange={handleSelectAll}
                              disabled={splitMode}
                            />
                          </th>
                        )}
                        <th className="px-4 py-2 text-left border">Than</th>
                        <th className="px-4 py-2 text-left border">Status</th>
                        <th className="px-4 py-2 text-left border">Source</th>
                        <th className="px-4 py-2 text-left border">Actions</th>
                        {/* শুধুমাত্র Packing List ক্যাটাগরিতে Finishing Yards কলাম দেখাবে */}
                        {category === "PackingList" && (
                          <th className="px-4 py-2 text-left border">
                            Finishing Yards
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredThans?.length > 0 ? (
                        filteredThans.map((than) => {
                          const originalThan = than.originalThanId
                            ? lotData.thans.find(
                                (t) => t._id === than.originalThanId
                              )
                            : null;

                          return (
                            <tr key={than._id} className="border-t">
                              {/* Packing List ক্যাটাগরি ছাড়া অন্য সব ক্ষেত্রে চেকবক্স দেখাবে */}
                              {category !== "PackingList" && (
                                <td className="px-4 py-2 border">
                                  <input
                                    type="checkbox"
                                    checked={selectedThans.includes(than._id)}
                                    onChange={() => handleThanSelect(than._id)}
                                    disabled={splitMode}
                                  />
                                </td>
                              )}
                              <td className="px-4 py-2 border">
                                {than.greigeYrd === "PT" ? (
                                  <span className="text-blue-600">PT Part</span>
                                ) : (
                                  <span className="font-medium">Than</span>
                                )}
                                : {than.greigeYrd}
                              </td>
                              <td className="px-4 py-2 border">
                                {than.Status}
                              </td>
                              <td className="px-4 py-2 border">
                                {originalThan
                                  ? `From: ${originalThan.greigeYrd}`
                                  : "Original"}
                              </td>
                              <td className="px-4 py-2 border">
                                {category === "PackingList" &&
                                  than.Status !== "Splited" && (
                                    <button
                                      onClick={() => handleSplitThan(than)}
                                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                                      disabled={splitMode}
                                    >
                                      Split
                                    </button>
                                  )}
                              </td>
                              {/* Finishing Yards ইনপুট বক্স সবসময় দেখাবে, চেকের উপর নির্ভর করবে না */}
                              {category === "PackingList" && (
                                <td className="px-4 py-2 border">
                                  <input
                                    type="number"
                                    placeholder="Enter yards"
                                    value={
                                      updatesByCategory.PackingList
                                        .thanUpdates?.[than._id]
                                        ?.finishingYrd || ""
                                    }
                                    onChange={(e) =>
                                      handleThanFinishingYardChange(
                                        than._id,
                                        e.target.value
                                      )
                                    }
                                    className="border p-1 rounded w-full"
                                  />
                                </td>
                              )}
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={category === "PackingList" ? 5 : 6}
                            className="px-4 py-2 text-center text-gray-500"
                          >
                            No thans available for this category
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Totals Display */}
                {!splitMode && (
                  <div className="mt-4 flex justify-between">
                    {category !== "PackingList" && selectedThans.length > 0 && (
                      <div className="font-semibold text-blue-700">
                        Total Selected Yards: {totalSelectedYards}
                      </div>
                    )}
                    {category === "PackingList" && (
                      <div className="font-semibold text-green-700">
                        Total Finishing Yards: {totalFinishingYards}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Status;
