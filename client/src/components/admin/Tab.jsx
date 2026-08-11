import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { logoutAction } from "../../redux/actions/adminActions";
import ButtonLoadingSpinner from "../loader/ButtonLoadingSpinner";
import { BiLogOut } from "react-icons/bi";
import { BsPeople, BsWindowStack } from "react-icons/bs";
import { IoSettingsOutline } from "react-icons/io5";

const Tab = ({ activeTab, handleTabClick }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await dispatch(logoutAction()).then(() => {
      navigate("/admin/signin");
    });
    setLoggingOut(false);
  };

  return (
    <div className="sticky left-0 top-0 z-30 mb-5 rounded-2xl border border-white/70 bg-white/90 p-2 shadow-soft backdrop-blur">
      <ul className="flex flex-wrap gap-2 text-center text-sm font-semibold text-ink-500">
        <li className="mr-2 flex items-center">
          <span
            className={`inline-flex cursor-pointer items-center rounded-xl px-3 py-2 ${
              activeTab === "logs"
                ? "bg-ink-900 text-white"
                : "hover:bg-background-100 hover:text-ink-900"
            }`}
            onClick={() => handleTabClick("logs")}
          >
            <BsWindowStack className="mr-1" />
            Logs
          </span>
        </li>
        <li className="mr-2 flex items-center">
          <span
            className={`inline-flex cursor-pointer items-center rounded-xl px-3 py-2 ${
              activeTab === "settings"
                ? "bg-ink-900 text-white"
                : "hover:bg-background-100 hover:text-ink-900"
            }`}
            onClick={() => handleTabClick("settings")}
          >
            <IoSettingsOutline className="mr-1" />
            Settings
          </span>
        </li>
        <li className="mr-2 flex items-center">
          <span
            className={`inline-flex cursor-pointer items-center rounded-xl px-3 py-2 ${
              activeTab === "Community Management"
                ? "bg-ink-900 text-white"
                : "hover:bg-background-100 hover:text-ink-900"
            }`}
            onClick={() => handleTabClick("Community Management")}
          >
            <BsPeople className="mr-1" />
            Community Management
          </span>
        </li>
        <li className="mr-2 flex items-center">
          <span
            className={`inline-flex cursor-pointer items-center rounded-xl px-3 py-2 ${
              activeTab === "logout"
                ? "bg-ink-900 text-white"
                : "hover:bg-red-50 hover:text-red-600"
            }`}
            onClick={handleLogout}
          >
            <BiLogOut className="mr-1" />
            <span
              className={`${
                activeTab === "logout"
                  ? "group-hover:text-gray-500"
                  : "group-hover:text-red-600"
              }`}
            >
              {loggingOut ? (
                <ButtonLoadingSpinner loadingText={"Logging out..."} />
              ) : (
                "Logout"
              )}
            </span>
          </span>
        </li>
      </ul>
    </div>
  );
};

export default Tab;
