import { PulseLoader } from "react-spinners";

const FallbackLoading = () => {
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <PulseLoader color="#14b8a6" />
    </div>
  );
};

export default FallbackLoading;
