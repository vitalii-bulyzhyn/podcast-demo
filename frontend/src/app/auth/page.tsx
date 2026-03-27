import { Panel } from "@/components/Panel";
import { SignInForm } from "@/components/SignInForm";

export default function AuthPage() {
  return (
    <div
      style={{
        width: "50vw",
        minWidth: 480,
        margin: "0 auto",
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <Panel title="Sign in / Sign up">
        <SignInForm />
      </Panel>
    </div>
  );
}
