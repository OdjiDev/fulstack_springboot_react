import type { ReactNode } from "react";

type AlertVariant = "success" | "error" | "info";

interface AlertProps {
  variant: AlertVariant;
  children: ReactNode;
  onClose?: () => void;
}

const ICONS: Record<AlertVariant, string> = {
  success: "\u2713",
  error: "!",
  info: "i",
};

/**
 * Message de succès / erreur réutilisable.
 * role="alert" permet aux lecteurs d'écran d'annoncer les erreurs.
 */
export function Alert({ variant, children, onClose }: AlertProps) {
  return (
    <div
      className={`alert alert--${variant}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <span className="alert__icon" aria-hidden="true">
        {ICONS[variant]}
      </span>
      <div className="alert__content">{children}</div>
      {onClose && (
        <button
          type="button"
          className="alert__close"
          onClick={onClose}
          aria-label="Fermer le message"
        >
          &times;
        </button>
      )}
    </div>
  );
}
