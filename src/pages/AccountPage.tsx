import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmActionDialog } from "../components/ui/ConfirmActionDialog";
import { CustomerDetails } from "../components/ui/CustomerDetails";
import { DataTable } from "../components/ui/DataTable";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { PasswordField } from "../components/ui/PasswordField";
import { SelectField } from "../components/ui/SelectField";
import { authApi } from "../features/auth/api/authApi";
import { RegisterUserDialog } from "../features/auth/components/RegisterUserDialog";
import { useLogout } from "../features/auth/hooks/useLogout";
import { UpdateCustomerDialog } from "../features/customer/components/UpdateCustomerDialog";
import { accountApi } from "../features/customer/services/AccountApi";
import type { WalletTransaction } from "../features/customer/services/AccountApi";
import type { CustomerUpdateValues } from "../features/customer/types/customer";
import { MockTopUpDialog } from "../features/payments/components/MockTopUpDialog";
import { apiErrorMessage } from "../shared/api/apiData";

const accountKey = ["admin-account"] as const;
const transactionTypeLabels: Record<string, string> = {
  CREDIT: "إضافة رصيد",
  DEBIT: "خصم رصيد",
};
const transactionTypeOptions = Object.entries(transactionTypeLabels).map(([value, label]) => ({
  value,
  label,
}));

export function AccountPage() {
  const queryClient = useQueryClient();
  const logout = useLogout();
  const profile = useQuery({ queryKey: accountKey, queryFn: accountApi.profile });
  const balance = useQuery({ queryKey: [...accountKey, "balance"], queryFn: accountApi.balance });
  const [transactionType, setTransactionType] = useState("");
  const transactions = useQuery({
    queryKey: [...accountKey, "transactions", transactionType],
    queryFn: ({ signal }) => accountApi.transactions({ signal, type: transactionType || undefined }),
  });
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [endSessions, setEndSessions] = useState<"others" | "all" | null>(null);
  const [registering, setRegistering] = useState(false);
  const [toppingUp, setToppingUp] = useState(false);
  const customer = profile.data && {
    ...profile.data,
    walletBalance: balance.data?.walletBalance ?? profile.data.walletBalance,
  };

  async function update(values: CustomerUpdateValues) {
    await accountApi.updateProfile(values);
    await queryClient.invalidateQueries({ queryKey: accountKey });
    setMessage("تم تحديث بيانات الحساب.");
  }

  function closePassword() {
    if (!pending) setChangingPassword(false);
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    const currentPassword = String(values.get("currentPassword") ?? "");
    const newPassword = String(values.get("newPassword") ?? "");
    if (!currentPassword || !newPassword) return;
    setPending(true);
    setError("");
    try {
      await accountApi.changePassword({ currentPassword, newPassword });
      setChangingPassword(false);
      setMessage("تم تغيير كلمة المرور.");
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر تغيير كلمة المرور."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title="حساب الإدارة"
        actions={<div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => { setError(""); setChangingPassword(true); }}>
            تغيير كلمة المرور
          </Button>
          <Button variant="secondary" onClick={() => { setMessage(""); setRegistering(true); }}>تسجيل مستخدم</Button>
        </div>} />
      {message && <p role="status" className="rounded-control bg-success-bg p-3 text-success-foreground">{message}</p>}
      {customer ? (
        <CustomerDetails customer={customer} onEdit={() => setEditing(true)} />
      ) : <ApiQueryFeedback pending={profile.isPending} failed={profile.isError} onRetry={() => profile.refetch()} />}
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-section-title">حركات المحفظة</h2>
          <Button variant="secondary" onClick={() => { setMessage(""); setToppingUp(true); }}>شحن تجريبي للمحفظة</Button>
        </div>
        <div className="max-w-xs">
          <SelectField label="نوع الحركة" name="type" options={transactionTypeOptions}
            value={transactionType} onChange={(event) => setTransactionType(event.target.value)} />
        </div>
        {transactions.isPending || transactions.isLoadingError ? (
          <ApiQueryFeedback pending={transactions.isPending} failed={transactions.isLoadingError}
            onRetry={() => transactions.refetch()} />
        ) : (
          <DataTable<WalletTransaction> caption="حركات المحفظة" data={transactions.data ?? []}
            getRowId={(item) => item.id} emptyMessage="لا توجد حركات في المحفظة."
            columns={[
              { id: "id", header: "الرقم", cell: (item) => item.id },
              { id: "type", header: "النوع", cell: (item) => transactionTypeLabels[item.type] ?? item.type },
              { id: "amount", header: "المبلغ", cell: (item) => item.amount },
              { id: "date", header: "التاريخ", cell: (item) => item.createdAt?.slice(0, 10) ?? "—" },
            ]} />
        )}
      </Card>
      <Card className="space-y-4 p-5">
        <h2 className="text-section-title">جلسات الدخول</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setEndSessions("others")}>إنهاء الجلسات الأخرى</Button>
          <Button variant="danger" onClick={() => setEndSessions("all")}>إنهاء كل الجلسات</Button>
        </div>
      </Card>
      {customer && editing && (
        <UpdateCustomerDialog customer={customer} onSave={update} onClose={() => setEditing(false)} />
      )}
      {changingPassword && (
        <Modal title="تغيير كلمة المرور" onClose={closePassword}>
          <form className="space-y-4" onSubmit={changePassword} aria-busy={pending}>
            <fieldset disabled={pending} className="space-y-4">
              <PasswordField label="كلمة المرور الحالية" name="currentPassword"
                autoComplete="current-password" required />
              <PasswordField label="كلمة المرور الجديدة" name="newPassword"
                autoComplete="new-password" required />
            </fieldset>
            {error && <p role="alert" className="text-error-foreground">{error}</p>}
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={closePassword} disabled={pending}>إلغاء</Button>
              <Button type="submit" disabled={pending}>{pending ? "جارٍ التغيير…" : "تغيير كلمة المرور"}</Button>
            </div>
          </form>
        </Modal>
      )}
      {endSessions && <ConfirmActionDialog title="إنهاء جلسات الدخول"
        description={endSessions === "all"
          ? "سيتم تسجيل الخروج من هذا الجهاز وكل الأجهزة الأخرى."
          : "سيتم تسجيل الخروج من الأجهزة الأخرى مع إبقاء الجلسة الحالية."}
        actionLabel="إنهاء الجلسات"
        onConfirm={async () => {
          await authApi.endSessions(endSessions);
          if (endSessions === "all") logout();
          else setMessage("تم إنهاء الجلسات الأخرى.");
        }}
        onClose={() => setEndSessions(null)} />}
      {registering && <RegisterUserDialog
        onRegistered={() => setMessage("تم تسجيل المستخدم.")}
        onClose={() => setRegistering(false)} />}
      {toppingUp && <MockTopUpDialog
        onConfirmed={() => {
          void queryClient.invalidateQueries({ queryKey: accountKey });
          setMessage("تم تأكيد الشحن التجريبي.");
        }}
        onClose={() => setToppingUp(false)} />}
    </section>
  );
}
