import { useState, useEffect } from "react";
import Tab from "../components/admin/Tab";
import Logs from "../components/admin/Logs";
import Settings from "../components/admin/Settings";
import CommunityManagement from "../components/admin/CommunityManagement";
import { useSelector, useDispatch } from "react-redux";
import { logoutAction } from "../redux/actions/adminActions";
import { useNavigate } from "react-router-dom";
const AdminPanel = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("logs");
  const adminPanelError = useSelector((state) => state.admin?.adminPanelError);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    if (adminPanelError === "Unauthorized") {
      dispatch(logoutAction()).then(() => {
        navigate("/admin/signin");
      });
    }
  }, [adminPanelError, dispatch, navigate]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-6">
      <div className="mb-5 w-full rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary-600">
          ConnectAI Admin
        </p>
        <h1 className="mt-2 text-2xl font-black text-ink-900">
          Platform operations
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Review moderation signals, community settings, and system activity.
        </p>
      </div>
      <Tab activeTab={activeTab} handleTabClick={handleTabClick} />

      {activeTab === "logs" && <Logs />}
      {activeTab === "settings" && <Settings />}
      {activeTab === "Community Management" && <CommunityManagement />}
    </div>
  );
};

export default AdminPanel;
