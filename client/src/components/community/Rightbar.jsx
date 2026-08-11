import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import LeaveModal from "../modals/LeaveModal";
import { getCommunityAction } from "../../redux/actions/communityActions";
import placeholder from "../../assets/placeholder.png";
import CommonLoading from "../loader/CommonLoading";

import {
  useBannerLoading,
  useIsModeratorUpdated,
} from "../../hooks/useCommunityData";
import { HiUserGroup, HiOutlineCheckBadge } from "react-icons/hi2";

const Rightbar = () => {
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  const dispatch = useDispatch();
  const { communityName } = useParams();

  const toggleLeaveModal = useCallback(() => {
    setShowLeaveModal((prevState) => !prevState);
  }, []);

  useEffect(() => {
    dispatch(getCommunityAction(communityName));
  }, [dispatch, communityName]);

  const communityData = useSelector((state) => state.community?.communityData);

  const isModeratorOfThisCommunity = useSelector(
    (state) => state.auth?.isModeratorOfThisCommunity
  );

  const { name, description, members, rules, banner } = useMemo(
    () => communityData || {},
    [communityData]
  );

  const bannerLoaded = useBannerLoading(banner);
  const isModeratorUpdated = useIsModeratorUpdated(isModeratorOfThisCommunity);

  if (!communityData) {
    return (
      <div className="flex justify-center">
        <CommonLoading />
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white">
      <div className="flex flex-col ">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600">
          Space details
        </p>
        <h2 className="mt-1 text-xl font-black text-ink-900">{name}</h2>
        <div className="flex items-center gap-2 text-primary mb-4">
          <HiUserGroup />
          <span className="mr-2">
            {members?.length || 0}{" "}
            {members?.length === 1 ? "member" : "members"}
          </span>
        </div>
      </div>

      {bannerLoaded ? (
        <img
          src={banner}
          alt="community banner"
        className="mb-4 h-40 w-full rounded-2xl object-cover"
          onError={(e) => {
            e.target.src = placeholder;
          }}
        />
      ) : (
        <img
          src={placeholder}
          alt="community banner placeholder"
          className="mb-4 h-40 w-full rounded-2xl object-cover"
        />
      )}

      <h3 className="text-sm leading-6 text-ink-600">{description}</h3>

      <div className="my-4">
        {isModeratorOfThisCommunity && (
          <Link
            to={`/community/${communityName}/moderator`}
            className="my-2 flex w-full items-center justify-center rounded-xl bg-ink-900 px-4 py-2 text-sm font-bold text-white shadow-md shadow-gray-50 hover:bg-primary-700"
          >
            Moderation Panel
          </Link>
        )}

        {isModeratorUpdated && !isModeratorOfThisCommunity && (
          <button
            onClick={toggleLeaveModal}
            className="my-2 flex w-full items-center justify-center rounded-xl border border-red-300 px-4 py-2 text-sm font-bold text-red-500 shadow-md shadow-red-50 hover:bg-red-500 hover:text-white"
          >
            Leave Community
          </button>
        )}
        {
          <LeaveModal
            show={showLeaveModal}
            toggle={toggleLeaveModal}
            communityName={communityName}
          />
        }
      </div>
      {rules && rules.length > 0 && (
        <div className="mb-4 text-ink-900">
          <span className="font-black">Space guidelines:</span>
          <ul className="flex flex-col gap-2 ">
            {rules.map((rule) => (
              <li key={rule._id} className="flex items-start gap-2 ">
                <HiOutlineCheckBadge className="text-lg flex-shrink-0 mt-1" />
                {rule.rule}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Rightbar;
