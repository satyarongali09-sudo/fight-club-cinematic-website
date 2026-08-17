import { useEffect, useRef, useState } from "react";

function getSubmissionMessage(result, responseStatus) {
  const providerMessage = String(result?.error || "");

  if (result?.stage === "validation") return providerMessage || "Please check the highlighted membership details.";
  if (/testing email address|testing mode|approved recipient/i.test(providerMessage)) {
    return "Email delivery is currently limited to the configured test recipient while the sending domain is being verified.";
  }
  if (result?.stage === "config") return "Membership email is temporarily unavailable while the mail service is being configured.";
  if (result?.stage === "resend" || result?.stage === "email") return "The mail service could not complete your request. Please try again shortly.";
  if (responseStatus >= 500) return "The membership service is temporarily unavailable. Please try again shortly.";

  return providerMessage || "Unable to complete your membership.";
}

export function Recruitment() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [membershipId, setMembershipId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const transitionTimerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(transitionTimerRef.current), []);

  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setStatus("idle");
    setMessage("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          age: formData.get("age"),
          occupation: formData.get("occupation")
        })
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(getSubmissionMessage(result, response.status));

      setMembershipId(result.membershipId);
      setStatus("transition");
      form.reset();
      transitionTimerRef.current = window.setTimeout(() => setStatus("success"), 1100);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof DOMException && error.name === "AbortError"
        ? "The server took too long to respond. Please try again."
        : error instanceof Error ? error.message : "Unable to complete your membership.");
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  }

  return (
    <section id="recruitment" className={`recruitment-section cinematic-section ${status === "success" ? "welcome-mode" : ""}`}>
      <img src="/images/soap.jpg" alt="A bar of pink soap in darkness" />
      {status === "transition" && <div className="join-transition" role="status" aria-live="polite"><span>Access granted</span></div>}
      <div className="recruitment-panel">
        <p className="micro-label">Recruitment terminal / 05</p>
        <h2>{status === "success" ? "Welcome to Fight Club" : "Join Project Mayhem"}</h2>
        <p>{status === "success" ? `Your file is now in the system. Membership ID: ${membershipId}` : "If you've come this far, you're already one of us."}</p>
        {!['success', 'transition'].includes(status) && <form onSubmit={submit}>
          <label htmlFor="member-name">Name<input id="member-name" name="name" required autoComplete="name" /></label>
          <label htmlFor="member-email">Email<input id="member-email" name="email" type="email" required autoComplete="email" /></label>
          <div className="form-row"><label htmlFor="member-age">Age<input id="member-age" name="age" type="number" min="18" required /></label><label htmlFor="member-occupation">Occupation<input id="member-occupation" name="occupation" required /></label></div>
          <label className="check-field" htmlFor="member-rules"><input id="member-rules" type="checkbox" required /> <span>I understand the rules.</span></label>
          {status === "error" && <p className="form-status form-status--error" role="alert">{message} <button className="retry-button" type="button" onClick={() => setStatus("idle")}>Try again</button></p>}
          <button className="terminal-button magnetic" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending welcome email..." : "Become a member"}</button>
        </form>}
      </div>
    </section>
  );
}
