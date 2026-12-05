import { apiData } from "../../../shared/api/apiData";

type PaymentId = string | number;

type MockTopUpResponse = {
  id?: PaymentId;
  paymentId?: PaymentId;
  payment?: { id: PaymentId };
};

export const paymentApi = {
  async createMockTopUp(amount: number, idempotencyKey: string): Promise<PaymentId> {
    const result = await apiData<MockTopUpResponse>({
      method: "post",
      url: "/payments/mock/top-up",
      data: { amount, idempotencyKey },
    });
    const paymentId = result?.paymentId ?? result?.payment?.id ?? result?.id;

    if (paymentId === undefined || paymentId === null || String(paymentId).trim() === "") {
      throw new Error("استجابة الخادم ما فيها رقم الدفعة.");
    }
    return paymentId;
  },

  confirmMockTopUp: (id: PaymentId) =>
    apiData<void>({ method: "post", url: `/payments/${encodeURIComponent(id)}/mock-confirm` }),
};
