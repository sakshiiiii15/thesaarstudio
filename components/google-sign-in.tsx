import { Button } from "../components/ui/button";
import { Dispatch, SetStateAction } from "react";
import { LoadingSpinner } from "./loading-spinner";
import { doGoogleLogin } from "../app/actions/auth-actions";
import { FaGoogle } from "react-icons/fa";

const GoogleSignIn = ({
  loading,
  setLoading,
}: {
  loading: boolean;
  setLoading: Dispatch<SetStateAction<boolean>>;
}) => {
  return (
    <Button
      className="w-full"
      variant="outline"
      disabled={loading}
      type="button"
      onClick={async () => {
        setLoading(true);
        await doGoogleLogin();
        setLoading(false);
      }}
    >
      {loading ? <LoadingSpinner /> : <FaGoogle />}
      Continue with Google
    </Button>
  );
};

export { GoogleSignIn };
