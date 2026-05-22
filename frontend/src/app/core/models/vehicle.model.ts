export interface Vehicle {
  id: string;
  userId: string;
  name: string;
  plate?: string;
  type?: string;
  year?: number;
  capacity: number;
  value?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleDto {
  name: string;
  plate?: string;
  type?: string;
  year?: number;
  capacity: number;
  value?: number;
}
