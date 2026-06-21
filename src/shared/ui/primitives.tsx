import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TableHTMLAttributes,
} from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import styles from "./ui.module.css";

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "small" | "medium";
  }
>(({ className, variant = "primary", size = "medium", type = "button", ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    className={clsx(styles.button, styles[variant], size === "small" && styles.small, className)}
    {...props}
  />
));
Button.displayName = "Button";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldProps
>(({ label, hint, error, id, className, ...props }, ref) => {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  return (
    <div className={styles.field}>
      <label htmlFor={controlId}>{label}</label>
      <input
        {...props}
        ref={ref}
        id={controlId}
        className={clsx(styles.control, className)}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? descriptionId : undefined}
      />
      {(error || hint) && (
        <span id={descriptionId} className={error ? styles.errorText : styles.hint}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
});
Input.displayName = "Input";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & FieldProps
>(({ label, hint, error, id, className, children, ...props }, ref) => {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  return (
    <div className={styles.field}>
      <label htmlFor={controlId}>{label}</label>
      <select {...props} ref={ref} id={controlId} className={clsx(styles.control, className)}>
        {children}
      </select>
      {(error || hint) && (
        <span className={error ? styles.errorText : styles.hint}>{error ?? hint}</span>
      )}
    </div>
  );
});
Select.displayName = "Select";

interface OverlayProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function Dialog({
  open,
  title,
  onClose,
  children,
  drawer = false,
}: OverlayProps & { drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={clsx(styles.dialog, drawer && styles.drawer)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      aria-labelledby={`${title.replaceAll(" ", "-")}-title`}
    >
      <div className={styles.dialogHeader}>
        <strong id={`${title.replaceAll(" ", "-")}-title`}>{title}</strong>
        <button className={styles.iconButton} aria-label={`Close ${title}`} onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className={styles.dialogBody}>{children}</div>
    </dialog>
  );
}

export function Modal(props: OverlayProps) {
  return <Dialog {...props} />;
}
export function Drawer(props: OverlayProps) {
  return <Dialog {...props} drawer />;
}

export function Table({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.tableWrap}>
      <table className={clsx(styles.table, className)} {...props} />
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <Button
        variant="secondary"
        size="small"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span aria-live="polite">
        Page {page} of {Math.max(totalPages, 1)}
      </span>
      <Button
        variant="secondary"
        size="small"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return <span className={styles.spinner} role="status" aria-label={label} />;
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(styles.skeleton, className)} aria-hidden="true" {...props} />;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.state}>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div className={styles.state} role="alert">
      <h3>{title}</h3>
      <p>{description}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

interface ToastItem {
  id: number;
  message: string;
  tone: "default" | "error";
}
interface ToastContextValue {
  notify: (message: string, tone?: ToastItem["tone"]) => void;
}
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const notify = (message: string, tone: ToastItem["tone"] = "default") => {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, tone }]);
    globalThis.setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      3500,
    );
  };
  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className={styles.toastRegion} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={clsx(styles.toast, toast.tone === "error" && styles.toastError)}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function Toast({
  message,
  tone = "default",
}: {
  message: string;
  tone?: ToastItem["tone"];
}) {
  return (
    <div className={clsx(styles.toast, tone === "error" && styles.toastError)} role="status">
      {message}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
