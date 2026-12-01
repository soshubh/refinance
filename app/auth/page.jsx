import PhoneForm from "../../components/phone-form";
export default function Auth() {
  return (
    <main className="auth-shell">
      <a href="/" className="flow-brand">
        <img
          src="/assets/gradright.svg"
          width="150"
          height="34"
          alt="GradRight home"
        />
      </a>
      <section className="auth-card">
        <h1>
          A fresh start for
          <br />
          your student loan.
        </h1>
        <p className="flow-description">
          Enter your contact number to continue to your refinancing assistant.
        </p>
        <PhoneForm />
      </section>
      <a href="/" className="flow-back">
        ← Back to refinancing
      </a>
    </main>
  );
}
