const UserPostCard = ({ post }) => {
  const author = post?.user || {};
  const initial = (author.name || author.username || "U").charAt(0).toUpperCase();

  return (
    <article className="mb-5 overflow-hidden rounded-3xl border border-white/70 bg-white/95 shadow-soft">
      <header className="flex items-center gap-3 p-4 sm:p-5">
        {author.avatar ? (
          <img
            className="h-11 w-11 rounded-full border border-primary-100 object-cover"
            src={author.avatar}
            alt={`${author.username || author.name || "User"}'s profile`}
          />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-700">
            {initial}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-ink-900">
            {author.name || author.username || "ConnectAI user"}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 text-sm text-ink-500">
            {author.username && <span>@{author.username}</span>}
            {post.createdAt && <span>{post.createdAt}</span>}
          </div>
        </div>
      </header>

      {post.content && (
        <p className="whitespace-pre-wrap break-words px-4 pb-4 text-ink-800 sm:px-5">
          {post.content}
        </p>
      )}

      {post.postType === "photo" && post.fileUrl && (
        <img
          className="max-h-[75vh] w-full bg-ink-900 object-contain"
          src={post.fileUrl}
          alt={post.content || `Photo shared by ${author.username || author.name || "a user"}`}
          loading="lazy"
        />
      )}
    </article>
  );
};

export default UserPostCard;
