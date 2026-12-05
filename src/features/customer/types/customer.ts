export type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  role: string;
  walletBalance: number | string;
  createdAt: string;
  updatedAt: string;
};

// الحقول المسموح تعديلها في عقد المستخدم المرسل.
// جميعها اختيارية.
export type CustomerUpdateValues = {
  name?: string;
  phone?: string;
  address?: string;
};

export type CustomerFormValues = Pick<Customer, "name" | "email" | "phone" | "address">;
