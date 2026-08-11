import { Link } from "react-router-dom";

const JoinedCommunityCard = ({ community }) => {
  return (
    <Link
      to={`/community/${community.name}`}
      className="mb-5 flex w-full flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <img
        className="h-44 w-full object-cover"
        src={community.banner}
        alt=""
        loading="lazy"
      />
      <div className="px-5 py-4">
        <h3 className="mb-2 text-lg font-black text-ink-900">
          {community.name}
        </h3>
        <p className="mb-2 text-sm font-medium text-ink-500">
          {community.members.length} members
        </p>
      </div>
    </Link>
  );
};

export default JoinedCommunityCard;
