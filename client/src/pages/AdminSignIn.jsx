import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import ButtonLoadingSpinner from "../components/loader/ButtonLoadingSpinner";
import { IoIosArrowRoundBack } from "react-icons/io";
import { signInAction } from "../redux/actions/adminActions";
import { useDispatch, useSelector } from "react-redux";
import ConnectAILogo from "../components/brand/ConnectAILogo";

const AdminSignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const signInError = useSelector((state) => state.admin?.signInError);

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const handleSubmit = (e) => {
    setSigningIn(true);
    e.preventDefault();
    const data = {
      username: username,
      password: password,
    };

    dispatch(signInAction(data)).then(() => {
      setSigningIn(false);
      navigate("/admin");
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-soft backdrop-blur">
        <div className="px-7 py-7">
          <div className="mx-auto flex justify-center">
            <ConnectAILogo />
          </div>

          <p className="mt-4 text-center text-sm font-medium text-ink-500">
            Sign in to the ConnectAI control room.
          </p>
          <form>
            <div className="w-full mt-4">
              <input
                onChange={handleUsernameChange}
                className="mt-2 block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-800 placeholder-ink-400 focus:border-primary-400 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-40"
                type="text"
                placeholder="Username"
                aria-label="Username"
              />
            </div>
            <div className="w-full mt-4">
              <input
                onChange={handlePasswordChange}
                className="mt-2 block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-800 placeholder-ink-400 focus:border-primary-400 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-40"
                type="password"
                placeholder="Password"
                aria-label="Password"
              />
            </div>
            {signInError && (
              <div className="relative mt-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                <span className="block sm:inline">{signInError}</span>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between">
              <Link to="/" className="text-sm font-semibold text-ink-600 hover:text-primary-600">
                <IoIosArrowRoundBack className="inline-block w-4 h-4 mr-2" />
                Back to home
              </Link>
              <button
                disabled={signingIn}
                type="submit"
                onClick={(e) => handleSubmit(e)}
                className="transform rounded-xl bg-ink-900 px-6 py-2.5 text-sm font-bold tracking-wide text-white transition-colors duration-300 hover:bg-primary-700 focus:outline-none focus:ring focus:ring-primary-300 focus:ring-opacity-50"
              >
                {signingIn ? (
                  <ButtonLoadingSpinner loadingText={"Signing in..."} />
                ) : (
                  "Sign in"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSignIn;
