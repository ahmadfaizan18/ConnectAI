import { useNavigate, Link } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-background">
      <div className="container mx-auto flex min-h-screen items-center px-6 py-12">
        <div className="mx-auto flex max-w-sm flex-col items-center rounded-3xl border border-white/70 bg-white/90 p-8 text-center shadow-soft">
          <p className="rounded-full bg-primary-50 p-3 text-sm font-medium text-primary-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </p>
          <h1 className="mt-3 text-2xl font-black text-ink-900">
            Page not found
          </h1>
          <p className="mt-4 text-ink-500">
            That ConnectAI route does not exist or has moved.
          </p>
          <div className="mt-6 flex w-full shrink-0 items-center gap-x-3 sm:w-auto">
            <button className="flex w-1/2 items-center justify-center gap-x-2 rounded-xl border border-ink-200 bg-white px-5 py-2 text-sm font-semibold text-ink-700 transition-colors duration-200 hover:bg-background-100 sm:w-auto">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="h-5 w-5 rtl:rotate-180"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18"
                />
              </svg>
              <span onClick={() => navigate(-1)}>Go back</span>
            </button>
            <button className="w-1/2 shrink-0 rounded-xl bg-ink-900 px-5 py-2 text-sm font-bold tracking-wide text-white transition-colors duration-200 hover:bg-primary-700 sm:w-auto">
              <Link to="/">Take me home</Link>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
