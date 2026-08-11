const ConnectAILogo = ({ className = "", compact = false }) => {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 via-accent-500 to-ink-900 text-sm font-black text-white shadow-soft">
        CA
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-xl font-black tracking-normal text-ink-900">
            ConnectAI
          </span>
          <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
            Social Intelligence
          </span>
        </div>
      )}
    </div>
  );
};

export default ConnectAILogo;
