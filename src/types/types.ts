interface IMotorcycle {
  id: string;
  manufacturer: string;
  model: string;
  year: number;
  color: string;
  fuelType: "PETROL" | "ELECTRIC";
  powerHP: number;
  odoMeter: number;
  licensePlate?: string | null;
  vin?: string | null;
  purchasedDate?: Date | null;
  purchasedPrice?: number | null;
  engineDisplacement?: number | null;
  powerKw?: number | null;
  imageUrl?: string | null;
}