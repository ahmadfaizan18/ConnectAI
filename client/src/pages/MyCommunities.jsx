import { useMemo, useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getJoinedCommunitiesAction } from "../redux/actions/communityActions";
import JoinedCommunityCard from "../components/community/JoinedCommunityCard";
import CommonLoading from "../components/loader/CommonLoading";

const MyCommunities = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  const joinedCommunities = useSelector(
    (state) => state.community?.joinedCommunities
  );

  useEffect(() => {
    const fetchData = async () => {
      await dispatch(getJoinedCommunitiesAction());
      setLoading(false);
    };
    fetchData();
  }, [dispatch]);

  const communityCards = useMemo(() => {
    if (!joinedCommunities) {
      return null;
    }
    return joinedCommunities.map((community) => (
      <div key={community._id} className="main-section flex items-center">
        <JoinedCommunityCard className="mb-5" community={community} />
      </div>
    ));
  }, [joinedCommunities]);

  if (loading) {
    return (
      <div className="col-span-2 flex h-screen items-center justify-center">
        <CommonLoading />
      </div>
    );
  }

  if (!joinedCommunities || joinedCommunities.length === 0) {
    return (
      <div className="main-section rounded-3xl border border-dashed border-primary-200 bg-white/80 p-8 text-center shadow-soft">
        <p className="text-lg font-black text-ink-900">
          You have not joined any spaces yet.
        </p>
        <p className="mt-2 text-sm text-ink-500">
          Explore available communities to start shaping your ConnectAI feed.
        </p>
      </div>
    );
  }

  return <div className="main-section">{communityCards}</div>;
};

export default MyCommunities;
