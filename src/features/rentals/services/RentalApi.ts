import { apiData, readAllPages } from "../../../shared/api/apiData";

export type Rental = {
  id: number;
  userId: number;
  clothingItemId: number;
  startDate: string;
  endDate: string;
  status: string;
  clothingItem?: { name?: string } | null;
};

export type RentalAction = "activate" | "return" | "cancel";

export const rentalsKey = ["rentals"] as const;

export const rentalApi = {
  list: (mine: boolean, signal?: AbortSignal, status?: string) =>
    readAllPages<Rental>(mine ? "/rentals/mine" : "/rentals", signal, { status }),
  changeStatus: (id: number, action: RentalAction) =>
    apiData<Rental>({ url: `/rentals/${id}/${action}`, method: "patch" }),
};
