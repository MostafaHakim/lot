import { Link } from "react-router-dom";
import Logo from "../img/logo.png";

function Home() {
  return (
    <div className="w-full p-4 flex flex-col items-center justify-center">
      <img className="w-20 rotating-logo" src={Logo} alt="HCML" />
      <div className="max-w-4xl w-full grid grid-cols-4 gap-1 items-center justify-center p-8">
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/lot"
        >
          New Lot
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/alllots"
        >
          All Lots
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/lottable"
        >
          Lot Table
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/Status"
        >
          Status
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/delivery"
        >
          Delivery
        </Link>

        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/challan"
        >
          Chalan
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/master"
        >
          Master
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/party"
        >
          Party
        </Link>
        <Link
          className="col-span-1 hover:translate-0.5 hover:shadow-md hover:shadow-gray-500 bg-sky-500 text-white text-xl text-center py-2  hover:bg-sky-600 transition-all duration-300 shadow-md"
          to="/production"
        >
          Production
        </Link>
      </div>
    </div>
  );
}

export default Home;
