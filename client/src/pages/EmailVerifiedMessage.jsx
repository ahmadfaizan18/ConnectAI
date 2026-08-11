import { useNavigate } from "react-router";

const EmailVerifiedMessage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/90 px-6 py-8 shadow-soft">
        <div className="mb-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-600">
            ConnectAI security
          </p>
          <h2 className="mb-4 mt-2 text-3xl font-black text-ink-900">
            Email verified
          </h2>
          <p className="text-ink-600">
            Your email has been verified and your account has been created
            successfully.
          </p>
        </div>
        <button
          onClick={() => navigate("/signin")}
          className="w-full rounded-xl bg-ink-900 px-4 py-2.5 font-bold text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
        >
          Login Now
        </button>
      </div>
    </div>
  );
};

export default EmailVerifiedMessage;
