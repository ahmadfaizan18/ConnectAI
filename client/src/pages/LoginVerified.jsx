import { useState, useCallback, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { Link } from "react-router-dom";
import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_URL || "";

const LoginVerified = () => {
  const [isVerified, setIsVerified] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const idFromUrl = searchParams.get("id");
  const emailFromUrl = searchParams.get("email");

  const handleVerify = useCallback(() => {
    const verifyUrl = `${BASE_URL}/auth/verify-login?id=${idFromUrl}&email=${emailFromUrl}`;
    axios
      .get(verifyUrl)
      .then((res) => {
        if (res.status === 200) {
          setIsVerified(true);
        }
      })
      .catch((err) => {
        setIsVerified(false);
      });
  }, [idFromUrl, emailFromUrl, setIsVerified]);

  useEffect(() => {
    // Automatically trigger handleVerify if both id and email are present in the URL
    if (idFromUrl && emailFromUrl) {
      handleVerify();
    }
  }, [idFromUrl, emailFromUrl, handleVerify]);

  if (!isVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="flex max-w-md items-center justify-center rounded-3xl border border-amber-200 bg-amber-50 p-6 text-ink-900 shadow-soft">
        <p className="text-center">
          You may not have been verified yet. Please check your email for a link
          to verify your account. If you have already verified your account,
          please try
          <Link className="font-bold text-primary-700" to="/signin">
            {" "}
            logging in{" "}
          </Link>
          again.
        </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/90 px-6 py-8 shadow-soft">
        <div className="mb-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-600">
            ConnectAI security
          </p>
          <h2 className="mb-4 mt-2 text-3xl font-black text-ink-900">
            Login verified
          </h2>
          <p className="text-ink-600">
            You have been verified and can now login.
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

export default LoginVerified;
