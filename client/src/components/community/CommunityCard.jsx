import { useState } from "react";
import JoinModal from "../modals/JoinModal";
import placeholder from "../../assets/placeholder.png";
import { MdOutlineGroupAdd } from "react-icons/md";
const CommunityCard = ({ community }) => {
  const [joinModalVisibility, setJoinModalVisibility] = useState({});

  const toggleJoinModal = (communityId, visible) => {
    setJoinModalVisibility((prev) => ({
      ...prev,
      [communityId]: visible,
    }));
  };
  return (
    <div className="flex justify-between rounded-3xl border border-white/70 bg-white/90 px-4 py-4 shadow-soft">
      <div className="w-full flex items-start">
        <img
          className="mr-4 h-12 w-12 rounded-2xl object-cover"
          src={community.banner || placeholder}
          alt="community banner"
          loading="lazy"
        />
        <div className="">
          <h4 className="line-clamp-1 text-base font-black text-ink-900">
            {community.name}
          </h4>
          <p className="text-sm text-ink-500">
            {community.members.length} members
          </p>
        </div>
      </div>

      <div className="">
        <button
          onClick={() => toggleJoinModal(community._id, true)}
          className="group rounded-2xl bg-ink-900 px-3 py-3 shadow-glow transition duration-300 hover:bg-primary-700"
        >
          <MdOutlineGroupAdd className="text-lg text-white" />
        </button>
        <JoinModal
          show={joinModalVisibility[community._id] || false}
          onClose={() => toggleJoinModal(community._id, false)}
          community={community}
        />
      </div>
    </div>
  );
};

export default CommunityCard;
