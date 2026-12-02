import {
  EXAMPLE_PROFILE,
  EXAMPLE_CONTACT,
} from "../../../../lib/example-profile.mjs";
import ChatWorkspace from "../../../../components/chat-workspace";
export default function Layout({ children }) {
  return (
    <>
      <ChatWorkspace
        basePath="/chat/test"
        exampleProfile={EXAMPLE_PROFILE}
        exampleContact={EXAMPLE_CONTACT}
      />
      {children}
    </>
  );
}
