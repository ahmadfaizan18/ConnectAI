const OwnInfoCard = ({ user }) => {
  return (
    <div className="my-5 space-y-3 rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between">
        <h3 className="text-lg font-black text-ink-900">Profile summary</h3>
        <div className="text-sm text-ink-500">
          Joined {user.duration} ago (
          {new Date(user.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          )
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between text-sm">
        <div className="text-ink-500">Total posts</div>
        <div className="font-bold text-ink-900">{user.totalPosts}</div>
      </div>
      <div className="flex flex-wrap items-center justify-between text-sm">
        <div className="text-ink-500">Spaces joined</div>
        <div className="font-bold text-ink-900">{user.totalCommunities}</div>
      </div>
      {user.totalPosts > 0 && (
        <div className="flex flex-wrap items-center justify-between text-sm">
          <div className="text-ink-500">Posts in spaces</div>
          <div className="font-bold text-ink-900">
            {user.totalPosts} in {user.totalPostCommunities}{" "}
            {user.totalPostCommunities === 1 ? "community" : "communities"}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between text-sm">
        <div className="text-ink-500">Followers</div>
        <div className="font-bold text-ink-900">
          {user.followers?.length ?? 0}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between text-sm">
        <div className="text-ink-500">Following</div>
        <div className="font-bold text-ink-900">
          {user.following?.length ?? 0}
        </div>
      </div>
    </div>
  );
};

export default OwnInfoCard;
