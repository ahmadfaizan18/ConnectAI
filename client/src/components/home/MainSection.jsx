import { memo, useMemo, useEffect, useState, useCallback } from "react";
import {
  getPostsAction,
  clearPostsAction,
} from "../../redux/actions/postActions";
import { useSelector, useDispatch } from "react-redux";
import Post from "../post/Post";
import CommonLoading from "../loader/CommonLoading";
import Home from "../../assets/home.jpg";

const MemoizedPost = memo(Post);

const LoadMoreButton = ({ onClick, isLoading }) => (
  <button
    className="my-3 w-full rounded-2xl bg-ink-900 p-3 text-sm font-bold text-white transition hover:bg-primary-700"
    onClick={onClick}
    disabled={isLoading}
  >
    {isLoading ? "Loading..." : "Load More Posts"}
  </button>
);

const MainSection = ({ userData }) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const posts = useSelector((state) => state.posts?.posts);
  const totalPosts = useSelector((state) => state.posts?.totalPosts);
  const [isLoadMoreLoading, setIsLoadMoreLoading] = useState(false);

  const LIMIT = 10;

  useEffect(() => {
    if (userData) {
      dispatch(getPostsAction(LIMIT, 0)).finally(() => {
        setIsLoading(false);
      });
    }

    return () => {
      dispatch(clearPostsAction());
    };
  }, [userData, dispatch, LIMIT]);

  const handleLoadMore = useCallback(() => {
    setIsLoadMoreLoading(true);
    dispatch(getPostsAction(LIMIT, posts.length)).finally(() => {
      setIsLoadMoreLoading(false);
    });
  }, [dispatch, LIMIT, posts.length]);

  const memoizedPosts = useMemo(() => {
    return posts.map((post) => <MemoizedPost key={post._id} post={post} />);
  }, [posts]);

  if (isLoading) {
    return (
    <div className="flex h-screen items-center justify-center">
        <CommonLoading />
      </div>
    );
  }
  return (
    <>
      <div className="mb-5 rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary-600">
          ConnectAI Feed
        </p>
        <h1 className="mt-2 text-2xl font-black text-ink-900">
          Ideas from your spaces
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Follow the latest posts from communities you have joined.
        </p>
      </div>
      <div>{memoizedPosts}</div>

      {posts.length > 0 && posts.length < totalPosts && (
        <LoadMoreButton
          onClick={handleLoadMore}
          isLoading={isLoadMoreLoading}
        />
      )}

      {posts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-primary-200 bg-white/80 p-8 text-center text-ink-700 shadow-soft">
          <p className="py-5 text-lg font-black text-ink-900">
            Your feed is ready for a first signal.
          </p>
          <p className="mb-4 max-w-md text-sm text-ink-500">
            Join a space and share a post to start shaping your ConnectAI
            network.
          </p>
          <img className="max-w-sm rounded-3xl" loading="lazy" src={Home} alt="Empty ConnectAI feed" />
        </div>
      )}
    </>
  );
};

export default MainSection;
