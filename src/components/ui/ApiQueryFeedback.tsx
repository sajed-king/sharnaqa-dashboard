import { Button } from "./Button";

type ApiQueryFeedbackProps = {
  pending: boolean;
  failed: boolean;
  onRetry: () => void;
};

export function ApiQueryFeedback({ pending, failed, onRetry }: ApiQueryFeedbackProps) {
  if (pending) {
    return <p role="status" className="p-6 text-center text-muted">جارٍ تحميل البيانات…</p>;
  }
  if (failed) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p role="alert" className="text-error-foreground">تعذّر تحميل البيانات.</p>
        <Button variant="secondary" onClick={onRetry}>إعادة المحاولة</Button>
      </div>
    );
  }
  return null;
}
