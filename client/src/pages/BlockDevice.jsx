import { useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import LoadingSpinner from "../components/loader/ButtonLoadingSpinner";
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "";

const BlockDevice = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const idFromUrl = searchParams.get("id");
  const emailFromUrl = searchParams.get("email");

  const handleBlock = useCallback(() => {
    setLoading(true);
    const blockLink = `${BASE_URL}/auth/block-login?id=${idFromUrl}&email=${emailFromUrl}`;
    axios
      .get(blockLink)
      .then((res) => {
        if (res.status === 200) {
          setLoading(false);
          navigate("/signin");
        }
      })
      .catch((err) => {
        setLoading(false);
      });
  }, [idFromUrl, emailFromUrl, setLoading, navigate]);

  return (
    <div className="relative flex justify-center bg-background">
      <div className="fixed inset-0 z-10 overflow-y-auto">
        <div className="flex items-end justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <span
            className="hidden sm:inline-block sm:align-middle sm:h-screen"
            aria-hidden="true"
          ></span>
          <div className="relative inline-block overflow-hidden rounded-3xl border border-white/70 bg-white/90 px-5 pb-5 pt-6 text-left align-bottom shadow-soft transition-all transform rtl:text-right sm:my-8 sm:w-full sm:max-w-sm sm:p-6 sm:align-middle">
            <div>
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-ink-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                </svg>
              </div>
              <div className="mt-2 text-center">
                <h3
                  className="text-lg font-black capitalize leading-6 text-ink-900"
                  id="modal-title"
                >
                  Block Device
                </h3>
                <p className="mt-2 text-sm text-ink-500">
                  Are you sure you want to block this ConnectAI device?
                </p>
              </div>
            </div>
            <div className="mt-5 sm:flex sm:items-center sm:justify-center">
              <div className="sm:flex sm:items-center sm:justify-center">
                <button className="mt-2 w-full rounded-xl border border-ink-200 px-4 py-2 text-sm font-bold capitalize tracking-wide text-ink-700 transition-colors duration-300 transform hover:bg-background-100 focus:outline-none focus:ring focus:ring-ink-300 focus:ring-opacity-40 sm:mx-2 sm:mt-0 sm:w-auto">
                  Cancel
                </button>
                <button
                  disabled={loading}
                  onClick={handleBlock}
                  className="mt-2 w-full rounded-xl bg-red-600 px-4 py-2 text-sm font-bold capitalize tracking-wide text-white transition-colors duration-300 transform hover:bg-red-700 focus:outline-none focus:ring focus:ring-red-300 focus:ring-opacity-40 sm:mt-0 sm:w-auto"
                >
                  {loading ? (
                    <LoadingSpinner loadingText={"Blocking..."} />
                  ) : (
                    "Block"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockDevice;
