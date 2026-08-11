import { memo, useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  getComPostsAction,
  clearCommunityPostsAction,
} from "../../redux/actions/postActions";
import PostForm from "../form/PostForm";
import Post from "../post/Post";
import FollowingUsersPosts from "./FollowingUsersPosts";
import CommonLoading from "../loader/CommonLoading";

const MemoizedPost = memo(Post);

const MainSection = () => {
  const dispatch = useDispatch();

  const communityData = useSelector((state) => state.community?.communityData);
  const communityPosts = useSelector((state) => state.posts?.communityPosts);

  const totalCommunityPosts = useSelector(
    (state) => state.posts?.totalCommunityPosts
  );

  const [activeTab, setActiveTab] = useState("All posts");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadMoreLoading, setIsLoadMoreLoading] = useState(false);
  const LIMIT = 10;

  const postError = useSelector((state) => state.posts?.postError);

  useEffect(() => {
    const fetchInitialPosts = async () => {
      if (communityData?._id) {
        dispatch(getComPostsAction(communityData._id, LIMIT, 0)).finally(() => {
          setIsLoading(false);
        });
      }
    };

    fetchInitialPosts();

    return () => {
      dispatch(clearCommunityPostsAction());
    };
  }, [dispatch, communityData]);

  const handleLoadMore = () => {
    if (
      !isLoadMoreLoading &&
      communityPosts.length > 0 &&
      communityPosts.length < totalCommunityPosts
    ) {
      setIsLoadMoreLoading(true);
      dispatch(
        getComPostsAction(communityData._id, LIMIT, communityPosts.length)
      ).finally(() => {
        setIsLoadMoreLoading(false);
      });
    }
  };

  const memoizedCommunityPosts = useMemo(() => {
    return communityPosts?.map((post) => (
      <MemoizedPost key={post._id} post={post} />
    ));
  }, [communityPosts]);

  if (isLoading || !communityData || !communityPosts) {
    return (
    <div className="main-section flex h-screen items-center justify-center">
        <CommonLoading />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="mb-5 rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary-600">
          ConnectAI space
        </p>
        <h1 className="mt-2 text-2xl font-black text-ink-900">
          {communityData.name}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Share updates, follow members, and keep the conversation focused.
        </p>
      </div>
      <ul className="flex rounded-2xl border border-ink-100 bg-white p-2 shadow-soft">
        <li
          className={`${
            activeTab === "All posts"
              ? "bg-ink-900 text-white"
              : "text-ink-500 hover:bg-background-100 hover:text-ink-900"
          } flex-1 cursor-pointer rounded-xl px-1 py-2 text-center font-bold`}
          onClick={() => setActiveTab("All posts")}
        >
          All posts
        </li>
        <li
          className={`${
            activeTab === "You're following"
              ? "bg-ink-900 text-white"
              : "text-ink-500 hover:bg-background-100 hover:text-ink-900"
          } flex-1 cursor-pointer rounded-xl px-1 py-2 text-center font-bold`}
          onClick={() => setActiveTab("You're following")}
        >
          You're following
        </li>
      </ul>
      <div className="mt-4 flex flex-col gap-4">
        {activeTab === "All posts" && (
          <>
            <div className="mb-4">
              <PostForm
                communityId={communityData._id}
                communityName={communityData.name}
              />
            </div>
            {postError && (
              <div className="mx-auto rounded-2xl border border-red-200 bg-red-50 p-3 text-center text-red-600">
                {postError}
              </div>
            )}

            <div>{memoizedCommunityPosts}</div>
            {communityPosts.length < totalCommunityPosts && (
              <button
                className="my-3 w-full rounded-2xl bg-ink-900 p-3 text-sm font-bold text-white transition hover:bg-primary-700"
                onClick={handleLoadMore}
                disabled={isLoadMoreLoading}
              >
                {isLoadMoreLoading ? "Loading..." : "Load More Posts"}
              </button>
            )}
          </>
        )}
        {activeTab === "You're following" && (
          <FollowingUsersPosts communityData={communityData} />
        )}
      </div>
    </div>
  );
};

export default MainSection;
