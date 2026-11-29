import { createPortal } from "react-dom";

function Notification({text, setActiveNotification}) {
  if (!text || text === "") return;

  setTimeout(() => {
    setActiveNotification("");
  }, 5500);

  return createPortal(
    <div
      style={{
        position: "fixed",
        top: "16px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        backgroundColor: "#ffffff",
        outlineColor: "#000000",
        outlineStyle: "solid",
        outlineWidth: "1px",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
      role="alert"
    >
      {text}
    </div>,
  document.body)
}

export default Notification;