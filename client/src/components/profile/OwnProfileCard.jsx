import { Link } from "react-router-dom";
import { CiEdit, CiLocationOn } from "react-icons/ci";
import { GrContactInfo } from "react-icons/gr";
import { useState } from "react";
import ProfileUpdateModal from "../modals/ProfileUpdateModal";
import Tooltip from "../shared/Tooltip";

const OwnProfileCard = ({ user }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft">
      <div
        className="flex cursor-pointer justify-end text-xl text-ink-500 hover:text-primary-600"
        onClick={handleOpenModal}
      >
        <Tooltip text="Edit profile">
          <CiEdit />
        </Tooltip>
      </div>
      <div className="flex flex-col items-center justify-between">
        <div className="flex flex-col items-center justify-center">
          <div className="">
            <img
              className="h-28 w-28 rounded-full border-4 border-primary-100 object-cover shadow-glow"
              src={user.avatar}
              alt="Profile"
            ></img>

            <ProfileUpdateModal
              user={user}
              isOpen={isModalOpen}
              onClose={handleCloseModal}
            />
          </div>

          <div>
            <h2 className="mt-5 text-center text-2xl font-black text-ink-900">
              {user.name}
            </h2>
            <p className="mt-1 text-center text-sm font-medium text-ink-500">
              @{user.username}
            </p>
            {user.bio ? (
              <p className="flex items-center justify-center gap-2 text-ink-600">
                <GrContactInfo className="text-gray-500" />
                {user.bio}
              </p>
            ) : (
              <p className="flex items-center justify-center gap-2 text-ink-400">
                <GrContactInfo className="text-gray-500" />
                Bio not added
              </p>
            )}
            <hr className="mt-3" />
          </div>
        </div>
      </div>
      <div className="my-3 flex flex-col justify-start">
        <p className="font-bold text-ink-900">Location</p>
        {user.location ? (
          <p className="flex items-center gap-2 text-ink-700">
            <CiLocationOn className="font-semibold" />
            {user.location}
          </p>
        ) : (
          <p className="flex items-center gap-2 text-ink-400">
            <CiLocationOn className="text-lg font-semibold" />
            Location not added
          </p>
        )}
      </div>

      <div className="mt-4 h-20 overflow-y-auto">
        <h3 className="mb-2 text-xl font-black text-ink-900">Interests</h3>
        {user.interests ? (
          <div className="flex flex-wrap gap-2">
            {user.interests.split(",").map((interest, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-sm font-bold text-primary-800 hover:bg-primary-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                {interest.trim()}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-ink-500">
            No interests have been set yet. Add some interests to let people
            know more about you.
          </p>
        )}
      </div>

      <span className="mt-3 flex flex-col items-center justify-center border-t">
        <Link
          className="mt-3 cursor-pointer font-bold text-primary hover:underline"
          to="/devices-locations"
        >
          Manage Devices and Locations
        </Link>
      </span>
    </div>
  );
};

export default OwnProfileCard;
