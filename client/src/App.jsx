import LotForm from "./components/LotForm";
import { Route, Routes } from "react-router-dom";
import LotTable from "./components/LotTable";
import Home from "./pages/Home";
import Status from "./components/Status";
import LotList from "./components/Lotlist";
import Lot from "./components/Lot";
import DeliveryChallan from "./components/DeliveryChallan";
import Delivery from "./components/Delivery";

import Master from "./components/Master";
import MasterProfile from "./components/MasterProfile";
import Party from "./components/Party";
import PartyProfile from "./components/PartyProfile";
import Production from "./components/Production";
import Update from "./components/Update";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/lot" element={<LotForm />} />
      <Route path="/lottable" element={<LotTable />} />
      <Route path="/Status" element={<Status />} />
      <Route path="/master" element={<Master />} />
      <Route path="/party" element={<Party />} />
      <Route path="/update/:id" element={<Update />} />
      <Route path="/production" element={<Production />} />
      <Route path="/alllots" element={<LotList />} />
      <Route path="/delivery" element={<Delivery />} />
      <Route path="/master/:masterName" element={<MasterProfile />} />
      <Route path="/party/:partyName" element={<PartyProfile />} />
      <Route path="/lot/:lotNumber" element={<Lot />} />
      <Route path="/challan" element={<DeliveryChallan />} />
    </Routes>
  );
}

export default App;
