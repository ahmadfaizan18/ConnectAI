import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CommonLoading from "../components/loader/CommonLoading";
import MainSection from "../components/moderator/MainSection";
import ModeratorsList from "../components/moderator/ModeratorsList";

const Moderator = () => {
  const navigate = useNavigate();
  const userRole = useSelector((state) => state.auth?.userData?.role);

  useEffect(() => {
    if (userRole !== "moderator") {
      navigate("/access-denied");
    }
  }, [userRole, navigate]);

  if (userRole !== "moderator") {
    return (
      <div className="col-span-3 flex h-screen items-center justify-center">
        <CommonLoading />
      </div>
    );
  }

  return (
    <>
      <div className="main-section rounded-2xl border border-white/70 bg-white/90 shadow-soft">
        <MainSection />
      </div>
      <div className="h-screen-20 sticky top-20 col-span-1 rounded-2xl border border-white/70 bg-white/90 p-5 shadow-soft">
        <ModeratorsList />
      </div>
    </>
  );
};

export default Moderator;
