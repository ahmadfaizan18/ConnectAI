import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetPasswordAction } from "../redux/actions/authActions";
import ButtonLoadingSpinner from "../components/loader/ButtonLoadingSpinner";
import ConnectAILogo from "../components/brand/ConnectAILogo";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const searchParams = new URLSearchParams(location.search);
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!token || !email) {
    return (
      <section className="min-h-screen bg-background">
        <div className="container mx-auto flex min-h-screen items-center justify-center px-6 py-10">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-white/70 bg-white/90 p-8 text-center shadow-soft backdrop-blur">
            <p className="text-sm font-medium text-ink-800">
              Invalid or expired reset link.
            </p>
            <Link
              to="/forgot-password"
              className="mt-4 inline-block font-bold text-primary-600 hover:text-primary-700"
            >
              Request a new reset link
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("Please enter a password with 6 or more characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const { error: actionError } = await dispatch(
      resetPasswordAction({ email, token, newPassword })
    );
    if (actionError) {
      setError(actionError);
      setLoading(false);
      return;
    }
    setLoading(false);
    navigate("/signin");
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
            Choose a new password for your account.
          </p>
          {error && (
            <div
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700"
              role="alert"
            >
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-6 block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-800 focus:border-primary-400 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-40"
            placeholder="New password"
            required
            autoComplete="off"
          />
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-4 block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-800 focus:border-primary-400 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-40"
            placeholder="Confirm new password"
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
                <ButtonLoadingSpinner loadingText="Resetting..." />
              ) : (
                "Reset password"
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

export default ResetPassword;
