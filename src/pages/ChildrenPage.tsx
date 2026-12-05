import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import {
  DataTable,
  type DataTableColumn,
} from "../components/ui/DataTable";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { Pagination } from "../components/ui/Pagination";
import { RowActionsMenu } from "../components/ui/RowActionsMenu";
import { SearchInput } from "../components/ui/SearchInput";

import { ChildFormDialog } from "../features/children/components/ChildFormDialog";
import {
  useChild,
  useChildActions,
  useChildren,
} from "../features/children/hooks/useChildren";
import type { Child, ChildFormValues } from "../features/children/types/child";

const PAGE_SIZE = 4;

type ChildEditor =
  | { mode: "create" }
  | { mode: "edit"; child: Child }
  | null;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Damascus",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function ChildrenPage() {
  const {
    data: childRecords = [],
    isPending,
    isLoadingError,
    refetch,
  } = useChildren();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [successMessage, setSuccessMessage] = useState("");

  const [editor, setEditor] = useState<ChildEditor>(null);

  const [viewingId, setViewingId] =
    useState<number | null>(null);

  const [deletingChild, setDeletingChild] =
    useState<Child | null>(null);

  const details = useChild(viewingId);
  const viewingChild = details.data;
  const { create, update, remove } = useChildActions();

  const searchTerm = search.trim().toLocaleLowerCase("ar");

  const filteredChildren = childRecords.filter((child) =>
    child.name.toLocaleLowerCase("ar").includes(searchTerm),
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredChildren.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleChildren = filteredChildren.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  async function handleSave(values: ChildFormValues) {
    if (editor?.mode === "edit") {
      await update.mutateAsync({ id: editor.child.id, values });
      setSuccessMessage("تم تحديث بيانات الطفل.");
    } else {
      await create.mutateAsync(values);
      setSearch("");
      setPage(1);
      setSuccessMessage("تمت إضافة الطفل.");
    }
  }

  function closeDeleteDialog() {
    if (!remove.isPending) {
      setDeletingChild(null);
    }
  }

  function handleDelete() {
    if (!deletingChild || remove.isPending) return;

    remove.mutate(deletingChild.id, {
      onSuccess: () => {
        setDeletingChild(null);
        setSuccessMessage("تم حذف بيانات الطفل.");
      },
    });
  }

  const columns: DataTableColumn<Child>[] = [
    {
      id: "id",
      header: "رقم الطفل",
      cell: (child) => (
        <bdi dir="ltr" className="font-semibold">
          {child.id}
        </bdi>
      ),
    },
    {
      id: "name",
      header: "الاسم",
      cell: (child) => (
        <span className="whitespace-nowrap font-medium">
          {child.name}
        </span>
      ),
    },
    {
      id: "birthDate",
      header: "تاريخ الميلاد",
      cell: (child) => (
        <time
          dateTime={child.birthDate}
          dir="ltr"
          className="whitespace-nowrap"
        >
          {formatDate(child.birthDate)}
        </time>
      ),
    },
    {
      id: "height",
      header: "الطول",
      cell: (child) => (
        <span className="whitespace-nowrap">
          {child.height} سم
        </span>
      ),
    },
    {
      id: "actions",
      header: "الإجراءات",
      cell: (child) => (
        <RowActionsMenu
          label={child.name}
          onView={() => setViewingId(child.id)}
          onEdit={() => {
            setSuccessMessage("");
            setEditor({
              mode: "edit",
              child,
            });
          }}
          onDelete={() => {
            setSuccessMessage("");
            remove.reset();
            setDeletingChild(child);
          }}
        />
      ),
    },
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader
        title="أطفال الحساب"
        className="[&_h1]:text-4xl sm:[&_h1]:text-5xl"
        actions={
          <Button
            onClick={() => {
              setSuccessMessage("");
              setEditor({ mode: "create" });
            }}
          >
            <Plus
              aria-hidden="true"
              size={20}
              strokeWidth={1.8}
            />

            إضافة طفل
          </Button>
        }
      />

      {successMessage && (
        <p
          role="status"
          className="rounded-control bg-success-bg px-4 py-3 text-body text-success-foreground"
        >
          {successMessage}
        </p>
      )}

      <Card className="p-5">
        <div className="max-w-xl">
          <SearchInput
            label="البحث عن طفل"
            placeholder="ابحث باسم الطفل"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </Card>

      <Card className="p-3 sm:p-4">
        {isPending ? (
          <div className="py-12 text-center text-muted">
            جارٍ تحميل بيانات الأطفال...
          </div>
        ) : isLoadingError ? (
          <div className="space-y-4 py-12 text-center">
            <p className="text-error-foreground">
              تعذّر تحميل بيانات الأطفال.
            </p>
            <Button variant="secondary" onClick={() => refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : (
          <DataTable
            caption="قائمة أطفال الحساب"
            data={visibleChildren}
            columns={columns}
            getRowId={(child) => child.id}
            emptyMessage="لا يوجد أطفال يطابقون البحث."
          />
        )}

        <div className="flex justify-center py-6">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </Card>

      {editor && (
        <ChildFormDialog
          key={
            editor.mode === "edit"
              ? editor.child.id
              : "new-child"
          }
          child={
            editor.mode === "edit"
              ? editor.child
              : undefined
          }
          onSave={handleSave}
          onClose={() => setEditor(null)}
        />
      )}

      {viewingId !== null && (
        <Modal
          title="تفاصيل الطفل"
          onClose={() => setViewingId(null)}
        >
          <div className="space-y-5">
            {viewingChild ? (
              <dl className="divide-y divide-outline">
                {[
                  ["الاسم", viewingChild.name],
                  ["تاريخ الميلاد", formatDate(viewingChild.birthDate)],
                  ["الطول", `${viewingChild.height} سم`],
                  ["نمط الملابس المفضّل", viewingChild.stylePrefs?.style || "غير محدّد"],
                  ["الألوان المفضّلة", viewingChild.stylePrefs?.colors?.join("، ") || "غير محدّدة"],
                  ["تاريخ الإضافة", formatDate(viewingChild.createdAt)],
                  ["آخر تحديث", formatDate(viewingChild.updatedAt)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-3">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-end font-medium text-heading">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : details.isError ? (
              <div className="space-y-3">
                <p role="alert" className="text-error-foreground">
                  تعذّر تحميل تفاصيل الطفل.
                </p>
                <Button variant="secondary" onClick={() => details.refetch()}>
                  إعادة المحاولة
                </Button>
              </div>
            ) : (
              <p role="status" className="text-muted">جارٍ تحميل تفاصيل الطفل...</p>
            )}

            <div className="flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setViewingId(null)}
              >
                إغلاق
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {deletingChild && (
        <Modal
          title="حذف طفل"
          onClose={closeDeleteDialog}
        >
          <p className="text-body leading-7 text-muted">
            هل تريد حذف بيانات الطفل «{deletingChild.name}»؟
          </p>

          {remove.isError && (
            <p role="alert" className="mt-4 text-error-foreground">
              تعذّر حذف بيانات الطفل. حاول مجدداً.
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={closeDeleteDialog}
              disabled={remove.isPending}
            >
              إلغاء
            </Button>

            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={remove.isPending}
            >
              {remove.isPending ? "جارٍ الحذف…" : "حذف الطفل"}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
