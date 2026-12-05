import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";
import type { CreateClothingItemRequest } from "../types/Clothing";

type ClothingFormProps = {
  onCreate: (values: CreateClothingItemRequest) => Promise<number>;
  onUpload: (id: number, images: readonly File[]) => Promise<void>;
  onClose: () => void;
};

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const imageLimit = 5;
const imageSizeLimit = 5 * 1024 * 1024;

export function ClothingForm({ onCreate, onUpload, onClose }: ClothingFormProps) {
  const hintId = useId();
  const saving = useRef(false);
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const close = () => { if (!saving.current) onClose(); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const fields = new FormData(event.currentTarget);
    const images = fields.getAll("images").filter((file): file is File => file instanceof File && Boolean(file.name));
    if (createdId !== null && images.length === 0) {
      setError("اختر الصور لإعادة رفعها.");
      return;
    }
    if (images.length > imageLimit) {
      setError("اختر 5 صور كحد أقصى.");
      return;
    }
    if (images.some((image) => !imageTypes.includes(image.type) || image.size > imageSizeLimit || image.size === 0)) {
      setError("اختر صور JPEG أو PNG أو WebP صالحة بحجم لا يتجاوز 5 ميغابايت للصورة.");
      return;
    }

    let id = createdId;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      if (id === null) {
        const values = readClothingFields(fields);
        id = await onCreate(values);
        setCreatedId(id);
      }
      if (images.length) await onUpload(id, images);
      onClose();
    } catch (error) {
      setError(id === null
        ? apiErrorMessage(error, "تعذّر إضافة القطعة.")
        : `تعذّر رفع الصور. ${apiErrorMessage(error, "يمكنك إعادة المحاولة.")}`);
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <Modal title={createdId === null ? "إضافة قطعة ملابس" : "رفع صور القطعة"} onClose={close}>
      <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
        {createdId === null ? <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
          <TextField label="اسم القطعة" name="name" required />
          <TextField label="النوع" name="category" placeholder="Tops" required />
          <TextField label="المقاس" name="size" placeholder="M" required />
          <TextField label="حالة القطعة" name="condition" defaultValue="GOOD" required />
          <TextField label="سعر البيع" name="salePrice" type="number" min="0" step="0.01" required />
          <TextField label="سعر الإيجار" name="rentPrice" type="number" min="0" step="0.01" required />
          <TextField label="التوفر" name="status" defaultValue="AVAILABLE" required />
          <TextField label="رقم الاستبدال (إن وجد)" name="sourceTradeInId" type="number" min="1" step="1" />
        </fieldset> : <p role="status" className="text-muted">تم حفظ القطعة رقم <bdi>{createdId}</bdi>.</p>}
        <label className="block space-y-2">
          <span className="block font-medium">صور القطعة</span>
          <input type="file" name="images" accept={imageTypes.join(",")} multiple disabled={pending}
            aria-describedby={hintId}
            className="block w-full rounded-control border border-outline p-2 text-sm file:me-3 file:rounded-control file:border-0 file:bg-surface-hover file:px-3 file:py-2 file:text-heading" />
          <span id={hintId} className="block text-sm text-muted">حتى 5 صور JPEG أو PNG أو WebP، بحجم 5 ميغابايت للصورة.</span>
        </label>
        {error && <p role="alert" className="text-error-foreground">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={pending}>{createdId === null ? "إلغاء" : "إغلاق"}</Button>
          <Button type="submit" disabled={pending}>
            {pending ? "جارٍ الحفظ…" : createdId === null ? "إضافة القطعة" : "إعادة رفع الصور"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function readClothingFields(fields: FormData): CreateClothingItemRequest {
  const text = (key: string) => String(fields.get(key) ?? "").trim();
  const name = text("name");
  const category = text("category");
  const size = text("size");
  const condition = text("condition");
  const status = text("status");
  const salePriceText = text("salePrice");
  const rentPriceText = text("rentPrice");
  if (!name || !category || !size || !condition || !status || !salePriceText || !rentPriceText) {
    throw new Error("يرجى ملء الحقول المطلوبة.");
  }

  const salePrice = Number(salePriceText);
  const rentPrice = Number(rentPriceText);
  if (!Number.isFinite(salePrice) || salePrice < 0 || !Number.isFinite(rentPrice) || rentPrice < 0) {
    throw new Error("أدخل سعراً صالحاً للبيع والإيجار.");
  }

  const tradeInText = text("sourceTradeInId");
  const sourceTradeInId = tradeInText ? Number(tradeInText) : undefined;
  if (sourceTradeInId !== undefined && (!Number.isSafeInteger(sourceTradeInId) || sourceTradeInId < 1)) {
    throw new Error("أدخل رقم استبدال صحيحاً.");
  }
  return { name, category, size, condition, salePrice, rentPrice, status, sourceTradeInId };
}
