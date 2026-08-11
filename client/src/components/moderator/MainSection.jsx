import { useState } from "react";
import ReportedPosts from "../moderator/ReportedPosts";
import MembersList from "../moderator/MembersList";
import BannerMembersList from "../moderator/BannerMembersList";

const MainSection = () => {
  const [activeTab, setActiveTab] = useState("Reported Posts");

  return (
    <div className="flex flex-col p-3">
      <div className="mb-4 rounded-2xl bg-background-100 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">
          ConnectAI Moderation
        </p>
        <h2 className="mt-1 text-xl font-black text-ink-900">
          Community safety queue
        </h2>
      </div>
      <ul className="flex flex-col gap-2 rounded-2xl border border-ink-100 bg-white p-2 md:flex-row">
        <li
          className={`${
            activeTab === "Reported Posts"
              ? "bg-ink-900 text-white"
              : "text-ink-500 hover:bg-background-100 hover:text-ink-900"
          } flex-1 cursor-pointer rounded-xl p-2 text-center font-semibold`}
          onClick={() => setActiveTab("Reported Posts")}
        >
          Reported Posts
        </li>
        <li
          className={`${
            activeTab === "Members"
              ? "bg-ink-900 text-white"
              : "text-ink-500 hover:bg-background-100 hover:text-ink-900"
          } flex-1 cursor-pointer rounded-xl p-2 text-center font-semibold`}
          onClick={() => setActiveTab("Members")}
        >
          Members
        </li>

        <li
          className={`${
            activeTab === "Banned Users"
              ? "bg-ink-900 text-white"
              : "text-ink-500 hover:bg-background-100 hover:text-ink-900"
          } flex-1 cursor-pointer rounded-xl p-2 text-center font-semibold`}
          onClick={() => setActiveTab("Banned Users")}
        >
          Banned Users
        </li>
      </ul>
      <div className="mt-4 flex flex-col gap-4">
        {activeTab === "Reported Posts" && <ReportedPosts />}
        {activeTab === "Members" && <MembersList />}
        {activeTab === "Banned Users" && <BannerMembersList />}
      </div>
    </div>
  );
};

export default MainSection;
