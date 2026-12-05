import { useState } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil } from "lucide-react";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import {
  DataTable,
  type DataTableColumn,
} from "../components/ui/DataTable";
import { PageHeader } from "../components/ui/PageHeader";
import { Modal } from "../components/ui/Modal";
import { Pagination } from "../components/ui/Pagination";
import { SearchInput } from "../components/ui/SearchInput";
import { SelectField } from "../components/ui/SelectField";

import { useChildren } from "../features/children/hooks/useChildren";
import {
  getSubscriptionStatusAppearance,
  subscriptionStatusOptions,
} from "../features/subscription/data/data";

import { CreateSubscriptionDialog } from "../features/subscription/components/CreateSubscriptionDialog";
import { SubscriptionDetailsDialog } from "../features/subscription/components/SubscriptionDetailsDialog";
import { UpdateSubscriptionDialog } from "../features/subscription/components/UpdateSubscriptionDialog";
import {
  subscriptionApi,
  subscriptionPlansKey,
  subscriptionsKey,
} from "../features/subscription/services/SubscriptionApi";

import type {
  SubscriptionAction,
  CreateSubscriptionRequest,
  Subscription,
} from "../features/subscription/types/Subscription";

const PAGE_SIZE = 4;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Damascus",
});

export function SubscriptionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [planId, setPlanId] = useState("");
  const [status, setStatus] = useState("");
  const [childId, setChildId] = useState("");
  const [page, setPage] = useState(1);

  const [successMessage, setSuccessMessage] = useState("");
  const [isCreating, setCreating] = useState(false);

  const [viewingId, setViewingId] =
    useState<number | null>(null);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const filters = {
    status: status || undefined,
    childId: childId ? Number(childId) : undefined,
  };
  const list = useQuery({
    queryKey: status || childId ? [...subscriptionsKey, filters] : subscriptionsKey,
    queryFn: ({ signal }) => subscriptionApi.list({ signal, ...filters }),
  });
  const children = useChildren();
  const plans = useQuery({ queryKey: subscriptionPlansKey, queryFn: subscriptionApi.plans });
  const subscriptions = list.data ?? [];
  const details = useQuery({
    queryKey: [...subscriptionsKey, viewingId],
    queryFn: viewingId === null ? skipToken : ({ signal }) => subscriptionApi.detail(viewingId, signal),
  });
  const unfilteredSubscriptions = queryClient.getQueryData<Subscription[]>(subscriptionsKey) ?? [];
  const planChoices = new Map(
    [...unfilteredSubscriptions, ...subscriptions].map(({ plan }) => [plan.id, plan.name]),
  );
  for (const plan of plans.data ?? []) planChoices.set(plan.id, plan.name);
  const planOptions = Array.from(planChoices, ([value, label]) => ({ value: String(value), label }));
  const childOptions = (children.data ?? []).map((child) => ({
    value: String(child.id),
    label: child.name,
  }));

  const editingSubscription = subscriptions.find(
    (subscription) => subscription.id === editingId,
  );

  const searchTerm = search.trim().toLocaleLowerCase("ar");

  const filteredSubscriptions = subscriptions.filter(
    (subscription) => {
      const searchableText = [
        String(subscription.id),
        subscription.child.name,
        subscription.plan.name,
      ]
        .join(" ")
        .toLocaleLowerCase("ar");

      const matchesSearch =
        searchableText.includes(searchTerm);

      const matchesPlan =
        planId === "" ||
        String(subscription.planId) === planId;

      return matchesSearch && matchesPlan;
    },
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  async function handleSubscriptionAction(
    subscriptionId: number,
    action: SubscriptionAction,
  ) {
    await subscriptionApi.changeStatus({ id: subscriptionId, action });
    await queryClient.invalidateQueries({ queryKey: subscriptionsKey });
    setSuccessMessage("تم تحديث حالة الاشتراك.");
  }

  async function createSubscription(data: CreateSubscriptionRequest) {
    await subscriptionApi.create(data);
    await queryClient.invalidateQueries({ queryKey: subscriptionsKey });
    setSearch("");
    setPlanId("");
    setStatus("");
    setChildId("");
    setPage(1);
    setSuccessMessage("تم إنشاء الاشتراك.");
  }

  const columns: DataTableColumn<Subscription>[] = [
    {
      id: "id",
      header: "رقم الاشتراك",
      cell: (subscription) => (
        <bdi dir="ltr" className="font-semibold">
          {subscription.id}
        </bdi>
      ),
    },
    {
      id: "child",
      header: "الطفل",
      cell: (subscription) => (
        <span className="whitespace-nowrap">
          {subscription.child.name}
        </span>
      ),
    },
    {
      id: "plan",
      header: "الباقة",
      cell: (subscription) => (
        <Badge
          variant="info"
          className="whitespace-nowrap"
        >
          {subscription.plan.name}
        </Badge>
      ),
    },
    {
      id: "startDate",
      header: "تاريخ البداية",
      cell: (subscription) => (
        <time
          dateTime={subscription.startDate}
          dir="ltr"
          className="whitespace-nowrap"
        >
          {dateFormatter.format(
            new Date(subscription.startDate),
          )}
        </time>
      ),
    },
    {
      id: "endDate",
      header: "تاريخ النهاية",
      cell: (subscription) => (
        <time
          dateTime={subscription.endDate}
          dir="ltr"
          className="whitespace-nowrap"
        >
          {dateFormatter.format(
            new Date(subscription.endDate),
          )}
        </time>
      ),
    },
    {
      id: "status",
      header: "الحالة",
      cell: (subscription) => {
        const appearance = getSubscriptionStatusAppearance(subscription.status);

        return (
          <Badge
            variant={appearance.variant}
            className="whitespace-nowrap"
          >
            {appearance.label}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "الإجراءات",
      cell: (subscription) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            title="عرض التفاصيل"
            aria-label={`تفاصيل الاشتراك ${subscription.id}`}
            onClick={() => {
              setEditingId(null);
              setViewingId(subscription.id);
            }}
          >
            <Eye
              aria-hidden="true"
              size={20}
              strokeWidth={1.8}
            />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            title="إدارة حالة الاشتراك"
            aria-label={`إدارة الاشتراك ${subscription.id}`}
            onClick={() => {
              setViewingId(null);
              setSuccessMessage("");
              setEditingId(subscription.id);
            }}
          >
            <Pencil
              aria-hidden="true"
              size={20}
              strokeWidth={1.8}
            />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader
        title="الاشتراكات"
        className="[&_h1]:text-4xl sm:[&_h1]:text-5xl"
        actions={<Button onClick={() => setCreating(true)}>إنشاء اشتراك</Button>}
      />

      {successMessage && (
        <p
          role="status"
          className="rounded-control bg-success-bg px-4 py-3 text-body text-success-foreground"
        >
          {successMessage}
        </p>
      )}

      <Card className="px-4 py-5 sm:px-6">
        <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <SearchInput
            label="البحث في الاشتراكات"
            placeholder="ابحث برقم الاشتراك أو اسم الطفل أو الباقة"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <SelectField
            label="الباقة"
            options={planOptions}
            emptyLabel="الكل"
            value={planId}
            onChange={(event) => {
              setPlanId(event.target.value);
              setPage(1);
            }}
          />

          <SelectField
            label="الطفل"
            name="childId"
            options={childOptions}
            emptyLabel={children.isPending ? "جارٍ تحميل الأطفال…" : "كل الأطفال"}
            value={childId}
            onChange={(event) => {
              setChildId(event.target.value);
              setPage(1);
            }}
            disabled={children.isPending || children.isLoadingError}
          />

          <SelectField
            label="حالة الاشتراك"
            name="status"
            options={subscriptionStatusOptions}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          />
        </div>
        {children.isLoadingError && (
          <Button size="sm" variant="secondary" className="mt-3" onClick={() => children.refetch()}>
            إعادة تحميل الأطفال
          </Button>
        )}
      </Card>

      <Card className="p-3 sm:p-4">
        {list.isPending || list.isLoadingError ? (
          <ApiQueryFeedback pending={list.isPending} failed={list.isLoadingError}
            onRetry={() => list.refetch()} />
        ) : (
        <div className="overflow-hidden rounded-card">
          <DataTable
            caption="قائمة الاشتراكات"
            data={visibleSubscriptions}
            columns={columns}
            getRowId={(subscription) => subscription.id}
            emptyMessage="لا توجد اشتراكات تطابق البحث."
          />
        </div>
        )}

        <div className="flex justify-center py-6">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </Card>

      {viewingId !== null && (details.data ? (
        <SubscriptionDetailsDialog
          subscription={details.data}
          onClose={() => setViewingId(null)}
        />
      ) : (
        <Modal title="تفاصيل الاشتراك" onClose={() => setViewingId(null)}>
          <ApiQueryFeedback pending={details.isPending} failed={details.isError}
            onRetry={() => details.refetch()} />
        </Modal>
      ))}

      {isCreating && (
        <CreateSubscriptionDialog onCreate={createSubscription} onClose={() => setCreating(false)} />
      )}

      {editingSubscription && (
        <UpdateSubscriptionDialog
          key={editingSubscription.id}
          subscription={editingSubscription}
          onSave={handleSubscriptionAction}
          onClose={() => setEditingId(null)}
        />
      )}
    </section>
  );
}
