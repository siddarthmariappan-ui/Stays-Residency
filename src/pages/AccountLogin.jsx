
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { supabase } from "../lib/supabase";

function AccountLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const [loginError, setLoginError] = useState("");

    const returnTo =
        location.state?.returnTo ||
        sessionStorage.getItem("reservationReturnTo") ||
        "/";

    const handleGoogleLogin = async (credentialResponse) => {
        setLoginError("");
        if (!credentialResponse?.credential) {
            setLoginError("Google sign-in was cancelled or could not be completed.");
            return;
        }
        try {
            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: "google",
                token: credentialResponse.credential,
            });
            if (error) throw error;
            if (!data.session) throw new Error("Google verification completed, but no Supabase session was created.");

            sessionStorage.setItem("staysGoogleVerified", "true");
            sessionStorage.setItem("reservationReturnTo", returnTo);
            navigate(returnTo, { replace: true });
        } catch (error) {
            setLoginError(error.message || "Google verification could not be connected to Supabase.");
        }
    };

    return (
        <main className="account-login-page">
            <button
                type="button"
                className="account-login-back"
                onClick={() => navigate(-1)}
            >
                ← Back
            </button>

            <section className="account-login-card" aria-labelledby="account-login-title">
                <div className="account-login-brand">STAYS</div>
                <h1 id="account-login-title">Sign in to reserve</h1>
                <p>Use your Google account to continue with this reservation.</p>

                <div className="google-login-button">
                    <GoogleLogin
                        onSuccess={handleGoogleLogin}
                        onError={() => setLoginError("Google sign-in could not be completed.")}
                        useOneTap={false}
                        text="continue_with"
                    />
                </div>

                {loginError && (
                    <p className="account-login-error" role="alert">
                        {loginError}
                    </p>
                )}

                <small>Google account verification is handled directly by Google.</small>
            </section>
        </main>
    );
}

export default AccountLogin;
