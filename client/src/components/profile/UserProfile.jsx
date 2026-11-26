import { useEffect, useState, memo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getUserAction } from "../../redux/actions/userActions";
import PostOnProfile from "../post/PostOnProfile";
import UserPostCard from "../post/UserPostCard";
import OwnProfileCard from "./OwnProfileCard";
import CommonLoading from "../loader/CommonLoading";
import OwnInfoCard from "./OwnInfoCard";
import NoPost from "../../assets/nopost.jpg";

const UserProfile = ({ userData }) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const user = useSelector((state) => state.user?.user);
  const userError = useSelector((state) => state.user?.userError);
  const posts = user?.posts;
  const profileUserId = userData?._id;

  useEffect(() => {
    if (!profileUserId) return;

    setLoading(true);
    dispatch(getUserAction(profileUserId)).finally(() => setLoading(false));
  }, [dispatch, profileUserId]);

  const MemoizedPostOnProfile = memo(PostOnProfile);

  let postToShow;

  postToShow = posts?.map((post) =>
    post.postType === "text" || post.postType === "photo" ? (
      <UserPostCard key={post._id} post={post} />
    ) : (
      <MemoizedPostOnProfile key={post._id} post={post} />
    )
  );

  return (
    <>
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <CommonLoading />
        </div>
      ) : userError ? (
        <div
          className="rounded-3xl border border-red-200 bg-white/90 p-6 text-center text-red-700 shadow-soft"
          role="alert"
        >
          Could not load your profile. {userError}
        </div>
      ) : !user || !Array.isArray(posts) ? (
        <div
          className="rounded-3xl border border-red-200 bg-white/90 p-6 text-center text-red-700 shadow-soft"
          role="alert"
        >
          Profile data is unavailable. Please reload the page.
        </div>
      ) : (
        <>
          <OwnProfileCard user={user} />
          <OwnInfoCard user={user} />

          <div className="my-5 rounded-3xl border border-white/70 bg-white/90 p-5 text-center shadow-soft">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-600">
              ConnectAI profile
            </p>
            <h3 className="mt-2 text-xl font-black text-ink-900">
              Your most recent posts
            </h3>
          </div>

          {postToShow?.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-primary-200 bg-white/80 p-8 text-center text-ink-700 shadow-soft">
              <p className="py-5 text-lg font-black text-ink-900">
                Your profile is waiting for its first idea.
              </p>
              <p className="mb-4 max-w-md text-sm text-ink-500">
                Share a text post or photo and it will appear here.
              </p>
              <img
                className="max-w-sm rounded-3xl"
                src={NoPost}
                alt="No ConnectAI posts yet"
              />
            </div>
          ) : (
            postToShow
          )}
        </>
      )}
    </>
  );
};

export default UserProfile;
