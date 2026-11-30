
import { useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import Auth from "./Auth";

type Props = {
  session: Session | null;
  authLoading: boolean;
};

const ACCEPTED_KEY = "couple_finance_invitation_accepted";

export default function AcceptInvitation({
  session,
  authLoading,
}: Props) {
  const token = new URLSearchParams(window.location.search).get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [alreadyAccepted] = useState(
    () => sessionStorage.getItem(ACCEPTED_KEY) === "true"
  );

  async function handleAcceptInvitation() {
    if (!token || !session?.user) return;

    setLoading(true);
    setError("");
    setSuccess("");

    const { data, error: rpcError } = await supabase.rpc(
      "accept_household_invitation",
      {
        invitation_token: token,
      }
    );

    setLoading(false);

    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    const result = data as {
      success?: boolean;
      message?: string;
    };

    if (!result?.success) {
      setError(result?.message ?? "We couldn't accept this invitation.");
      return;
    }

    sessionStorage.setItem(ACCEPTED_KEY, "true");

    setSuccess(
      "Welcome to your household! Your invitation has been accepted. ♡"
    );

    window.history.replaceState(
      {},
      document.title,
      "/accept-invitation"
    );
  }

  if (authLoading) {
    return (
      <main className="auth-screen">
        <div className="auth-card">
          <p>Getting your invitation ready...</p>
        </div>
      </main>
    );
  }

  // Show success before checking whether the URL still has a token.
  if (success || alreadyAccepted) {
    return (
      <main className="auth-screen">
        <div className="auth-card">
          <a className="auth-brand" href="/">
            <span className="auth-brand-icon">♡</span>
            <span>
              together<span className="auth-brand-dot">.</span>
            </span>
          </a>

          <div className="auth-card-heading">
            <span className="auth-mini-label">A LITTLE SPACE TOGETHER</span>
            <h2>You're all set! ♡</h2>
            <p>
              Welcome to your household. Your invitation has been accepted.
            </p>
          </div>

          <p className="auth-success" role="status">
            {success || "This invitation has already been accepted. ♡"}
          </p>

          <button
            className="auth-submit"
            type="button"
            onClick={() => window.location.assign("/")}
          >
            Go to my household ♡
          </button>

          <p className="auth-footer">
            MADE WITH A LITTLE LOVE ♥ FOR YOUR LIFE TOGETHER
          </p>
        </div>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="auth-screen">
        <div className="auth-card">
          <h2>Invitation link not found ♡</h2>
          <p>This link doesn't contain a valid invitation token.</p>
          <a className="auth-submit" href="/">
            Go to Couple Finance
          </a>
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return <Auth redirectTo={window.location.href} />;
  }

  return (
    <main className="auth-screen">
      <div className="auth-card">
        <a className="auth-brand" href="/">
          <span className="auth-brand-icon">♡</span>
          <span>
            together<span className="auth-brand-dot">.</span>
          </span>
        </a>

        <div className="auth-card-heading">
          <span className="auth-mini-label">A LITTLE SPACE TOGETHER</span>
          <h2>You're invited! ♡</h2>
          <p>
            You've been invited to join a household on Couple Finance.
          </p>
        </div>

        <div className="auth-note">
          <span>♡</span>
          <p>
            Signed in as <strong>{session.user.email}</strong>
          </p>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="auth-submit"
          type="button"
          onClick={handleAcceptInvitation}
          disabled={loading}
        >
          {loading ? "Accepting invitation..." : "Accept Invitation ♡"}
        </button>

        <p className="auth-footer">
          MADE WITH A LITTLE LOVE ♥ FOR YOUR LIFE TOGETHER
        </p>
      </div>
    </main>
  );
}
