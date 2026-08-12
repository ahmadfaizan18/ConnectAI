import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import axios from "axios";
import LoadingSpinner from "../components/loader/ButtonLoadingSpinner";

const BASE_URL = process.env.REACT_APP_API_URL || "";

const VerifyEmail = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const codeFromUrl = searchParams.get("code");
  const emailFromUrl = searchParams.get("email");
  const email = location.state ? location.state : emailFromUrl;

  const [code, setCode] = useState(codeFromUrl ? codeFromUrl : "");
  const [error, setError] = useState("");

  const handleCodeChange = (e) => {
    setCode(e.target.value);
  };

  const handleVerify = useCallback(() => {
    setLoading(true);
    const verificationLink = `${BASE_URL}/auth/verify?code=${code}&email=${email}`;
    axios
      .get(verificationLink)
      .then((res) => {
        if (res.status === 200) {
          navigate("/email-verified");
          setCode("");
          setError("");
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(
          err.response.data.message || "Invalid code, please try again."
        );

        setLoading(false);
      });
  }, [code, email, navigate, setLoading, setError]);

  useEffect(() => {
    // Automatically trigger handleVerify if both code and email are present in the URL
    if (codeFromUrl && emailFromUrl) {
      handleVerify();
    }
  }, [codeFromUrl, emailFromUrl, handleVerify]);

  if (error === "Email is already verified") {
    navigate("/signin");
  }

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-background">
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-white/70 bg-white/90 p-7 shadow-soft">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-600">
            ConnectAI security
          </p>
          <h2 className="mb-4 mt-2 text-2xl font-black text-ink-900">
            Verify your email address
          </h2>

          {!codeFromUrl && !emailFromUrl && (
            <p className="mb-4 text-sm leading-6 text-ink-600">
              A verification code was sent to your email address. Please either
              <span className="font-bold"> follow </span>
              the link in the email or
              <span className="font-bold"> enter </span>
              the code below.
            </p>
          )}

          <div className="mb-4">
            <input
              type="text"
              placeholder="Verification code"
              className="w-full rounded-xl border-2 border-ink-200 p-3 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100"
              value={code}
              onChange={handleCodeChange}
            />
          </div>
          {error && <div className="mb-4 text-sm text-red-500">{error}</div>}
          <button
            disabled={loading}
            className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-700"
            onClick={handleVerify}
          >
            {loading ? (
              <LoadingSpinner loadingText={"Verifying..."} />
            ) : (
              "Verify"
            )}
          </button>
          <button
            className="ml-4 rounded-xl bg-background-200 px-5 py-2.5 text-sm font-bold text-ink-700 hover:bg-background-300"
            onClick={() => {
              navigate("/signup");
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
