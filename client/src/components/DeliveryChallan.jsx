import { useState, useRef } from "react";
import axios from "axios";
import Logo from "../img/Logo.png";
import { useReactToPrint } from "react-to-print";
import ChalanPrint from "./ChalanPrint";
import { Link } from "react-router-dom";

const DeliveryChallan = () => {
  const [challanNo, setChallanNo] = useState("");
  const [data, setData] = useState([]);
  const [partyName, setPartyName] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [chalanComments, setChallanComments] = useState("");

  // এখানে ref বানালাম
  const printRef = useRef();
  // ===================================================

  // 🔹 চালানের ডাটা ফেচ
  const handleFetch = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/lot/chalan/${challanNo}`
      );
      const lots = res.data;

      if (lots.length > 0) {
        setPartyName(lots[0].partyName);
        setReceivedDate(lots[0].DateofReceived);

        const summary = lots.map((lot, idx) => {
          // ❗ শুধু এই চালানের থানগুলো রাখি
          const challanThans = lot.thans.filter(
            (t) => String(t.deliveryChalanNo) === String(challanNo)
          );

          const thanCount = challanThans.length;
          let greyQty = 0;
          let finishQty = 0;

          challanThans.forEach((t) => {
            const g = parseFloat(t.greigeYrd);
            if (!isNaN(g)) greyQty += g;

            const f = parseFloat(t.finishingYrd);
            if (!isNaN(f)) finishQty += f;
          });

          return {
            serial: idx + 1,
            date: lot.DateofReceived,
            lot: lot.lotNumber,
            type: lot.fabricType,
            quality: lot.fabricQuality,
            than: thanCount,
            greyQty,
            finishQty,
            packing: challanThans[0]?.pakinglistNo || "",
          };
        });

        // ❗ শুধু সেই lot গুলো রাখব যেগুলোতে অন্তত ১টা থান আছে
        setData(summary.filter((item) => item.than > 0));
      }
    } catch (err) {
      console.error(err);
      alert("ডেটা লোড করা যায়নি");
    }
  };

  // 🔹 মোট হিসাব
  const totalThan = data.reduce((sum, item) => sum + item.than, 0);
  const totalGrey = data.reduce((sum, item) => sum + item.greyQty, 0);
  const totalFinish = data.reduce((sum, item) => sum + item.finishQty, 0);

  // প্রিন্ট ফাংশন
  const handlePrint = useReactToPrint({
    contentRef: printRef, // নতুন ভার্সনে contentRef লাগে
    documentTitle: `Delivery_Challan_${challanNo}`,
    pageStyle: `
    @page {
      size: A4 landscape;
      margin: 5mm;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
      }
    }
  `,
  });

  return (
    <div className="max-w-6xl mx-auto border border-black p-6 text-sm">
      {/* Input চালান নং */}
      <div className="flex flex-row items-center justify-between">
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            placeholder="চালান নং দিন"
            className="border p-2"
            value={challanNo}
            onChange={(e) => setChallanNo(e.target.value)}
          />
          <button
            onClick={handleFetch}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            লোড করুন
          </button>
          <button
            onClick={handlePrint}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            প্রিন্ট / পিডিএফ
          </button>
        </div>
        <Link to={-1} className="bg-sky-500 text-white px-4 py-2 rounded">
          Back
        </Link>
      </div>

      {/* প্রিন্ট এরিয়াকে ref দিয়ে wrap করলাম */}
      <div className="border p-4">
        {/* Header */}
        <div className="flex flex-row items-start justify-between p-4">
          <div className="flex flex-row item-center justify-start space-x-2">
            <img className="w-18 h-18 mt-2" src={Logo} alt="HCML" />
            <div className="text-center pb-4 flex flex-col items-start justify-start">
              <h1 className="text-xl font-bold">
                হারুন কম্পোজিট মিলস লিমিটেড...
              </h1>
              <p>গোলাকান্দাইল, ভুলতা, রূপগঞ্জ, নারায়ণগঞ্জ</p>
              <p className="text-xs">
                harun.composite@gmail.com | hcml.factory@gmail.com
              </p>
              <p className="text-xs">01329755381, 01329755382, 01329755383</p>
            </div>
          </div>
          <div className="flex flex-row items-center justify-center space-x-2">
            <h2>ডেলিভারি চালান পত্র</h2>
            <h2 className="py-2 px-8 border-2 rounded-md">Office Copy</h2>
          </div>
          <div className="flex flex-col justify-center items-start text-sm font-semibold space-y-2">
            <p className="border-b-4 border-double">
              চালান নং: <span className="font-bold">{challanNo}</span>
            </p>
            <p className="border-b-4 border-double">
              তারিখঃ <span className="font-bold">{receivedDate}</span>
            </p>
          </div>
        </div>

        {/* Buyer Info */}
        <div className="flex flex-col mt-4">
          <div>
            <p className="border border-b-0 border-black px-2 py-1">
              <strong>নাম:</strong> {partyName}
            </p>
            <p className="border border-black px-2 py-1">
              <strong>ঠিকানা:</strong>
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="mt-1 overflow-x-auto">
          <table className="table-auto w-full border border-black text-center text-xs">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-black">ক্রমিক</th>
                <th className="border border-black">চালান তারিখ</th>
                <th className="border border-black">লট নাম্বার</th>
                <th className="border border-black">কাপড়ের ধরন</th>
                <th className="border border-black">কোয়ালিটি</th>
                <th className="border border-black">থান</th>
                <th className="border border-black">গ্রে পরিমাণ</th>
                <th className="border border-black">ফিনিশিং পরিমাণ</th>
                <th className="border border-black">প্যাকিং লিস্ট</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black">{item.serial}</td>
                  <td className="border border-black">{item.date}</td>
                  <td className="border border-black">{item.lot}</td>
                  <td className="border border-black">{item.type}</td>
                  <td className="border border-black">{item.quality}</td>
                  <td className="border border-black">{item.than}</td>
                  <td className="border border-black">{item.greyQty}</td>
                  <td className="border border-black">{item.finishQty}</td>
                  <td className="border border-black">{item.packing}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="border border-black text-right" colSpan="5">
                  মোট
                </td>
                <td className="border border-black">{totalThan}</td>
                <td className="border border-black">{totalGrey}</td>
                <td className="border border-black">{totalFinish}</td>
                <td className="border border-black"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col space-y-2 mt-4">
          <div className="flex flex-row items-start justify-between">
            <label className="text-xs" htmlFor="comnt">
              মন্তব্য:
            </label>
            <textarea
              id="comnt"
              name="w3review"
              rows="4"
              cols="160"
              className="border px-2"
              onChange={(e) => {
                setChallanComments(e.target.value);
              }}
            ></textarea>
          </div>
          <ul className="list-disc pl-4 text-xs">
            <li>
              ফিনিশিং ডিপার্টমেন্টের পরিমাপ, ফোল্ডিং/ডেলিভারি ডিপার্টমেন্ট, মজুদ
              বিভাগ কর্তৃক নিশ্চিত করতে হবে।
            </li>
            <li>
              ফিনিশিং ডিপার্টমেন্ট কর্তৃক অ্যাসাইন করা চালান ছাড়া ফোল্ডিং
              ডিপার্টমেন্ট চালান গ্রহণ করবেন না।
            </li>
            <li>
              গ্রাহকের প্রতিনিধির স্বাক্ষর ব্যতীত চালান প্রদান করলে প্রতিষ্ঠানের
              কোন দায়ভার থাকবে না।
            </li>
          </ul>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-6 mt-6 text-xs ">
          <div>
            <p className="font-bold">Delivered By:</p>
            <p>নাম: </p>
            <p>তারিখ: </p>
            <p>স্বাক্ষর: __________________</p>
          </div>
          <div>
            <p className="font-bold">Received By:</p>
            <p>নাম:</p>
            <p>তারিখ:</p>
            <p>স্বাক্ষর: __________________</p>
          </div>
        </div>
      </div>
      <div className="hidden">
        <ChalanPrint
          printRef={printRef}
          challanNo={challanNo}
          receivedDate={receivedDate}
          partyName={partyName}
          data={data}
          totalThan={totalThan}
          totalGrey={totalGrey}
          totalFinish={totalFinish}
          chalanComments={chalanComments}
          ref={printRef}
        />
      </div>
    </div>
  );
};

export default DeliveryChallan;
