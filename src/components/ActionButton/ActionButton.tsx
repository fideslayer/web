import { FidesButton, type FidesButtonProps } from "../FidesButton/FidesButton";
import "./action-button.css";

// Mask, not <img>: the svg has a hardcoded fill, so currentColor must paint it.
export function ActionButton({ children, ...buttonProps }: FidesButtonProps) {
  return (
    <FidesButton
      type="button"
      variant="filled"
      radius={0}
      classNames={{ root: "action-button" }}
      rightSection={<span aria-hidden="true" className="action-button-icon" />}
      {...buttonProps}
    >
      {children}
    </FidesButton>
  );
}
