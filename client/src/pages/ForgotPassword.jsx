import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { forgotPasswordAction } from "../redux/actions/authActions";
import ButtonLoadingSpinner from "../components/loader/ButtonLoadingSpinner";
import ConnectAILogo from "../components/brand/ConnectAILogo";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { error: actionError } = await dispatch(forgotPasswordAction(email));
    if (actionError) {
      setError(actionError);
    } else {
      setMessage(
        "If an account exists for that email, a reset link has been sent."
      );
    }
    setLoading(false);
  };

  return (
    <section className="min-h-screen bg-background">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-6 py-10">
        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-md rounded-3xl border border-white/70 bg-white/90 p-8 shadow-soft backdrop-blur"
        >
          <div className="mx-auto flex justify-center">
            <ConnectAILogo />
          </div>
          <p className="mt-6 text-center text-sm font-medium text-ink-500">
            Enter your email address and we'll send you a link to reset your
            password.
          </p>
          {error && (
            <div
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700"
              role="alert"
            >
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {message && (
            <div
              className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700"
              role="alert"
            >
              <span className="block sm:inline">{message}</span>
            </div>
          )}
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-6 block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-800 focus:border-primary-400 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-40"
            placeholder="Email address"
            required
            autoComplete="off"
          />
          <div className="mt-6">
            <button
              type="submit"
              disabled={loading}
              className={`w-full transform rounded-xl bg-ink-900 px-6 py-3 text-sm font-bold tracking-wide text-white transition-colors duration-300 hover:bg-primary-700 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-50 ${
                loading ? "cursor-not-allowed opacity-50" : ""
              }`}
            >
              {loading ? (
                <ButtonLoadingSpinner loadingText="Sending..." />
              ) : (
                "Send reset link"
              )}
            </button>
          </div>
          <div className="mt-6 text-center text-sm text-ink-600">
            Remembered your password?{" "}
            <Link
              to="/signin"
              className="font-bold text-primary-600 hover:text-primary-700"
            >
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
};

export default ForgotPassword;
