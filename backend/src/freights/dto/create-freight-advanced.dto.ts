import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

class DriverDto {
  @IsBoolean()
  calculateDriver: boolean;

  @IsNumber() @Min(0) salary: number;
  @IsNumber() @Min(0) hazardPay: number;
  @IsNumber() @Min(0) dailyAllowance: number;
  @IsNumber() @Min(0) healthInsurance: number;
  @IsNumber() @Min(0) foodAllowance: number;
  @IsNumber() @Min(0) lifeInsurance: number;
  @IsNumber() @Min(0) bonus: number;
  @IsNumber() @Min(0) productivityBonus: number;
}

class CapexDto {
  @IsNumber() @Min(0) truckValue: number;
  @IsNumber() @Min(0) truckPis: number;
  @IsNumber() @Min(0) truckIcms: number;
  @IsNumber() @Min(0) truckDepreciation: number;
  @IsNumber() @Min(0) truckSelic: number;
  @IsNumber() @Min(0) trailerValue: number;
  @IsNumber() @Min(0) trailerPis: number;
  @IsNumber() @Min(0) trailerIcms: number;
  @IsNumber() @Min(0) trailerDepreciation: number;
  @IsNumber() @Min(0) trailerSelic: number;
  @IsNumber() @Min(0) adminCost: number;
  @IsNumber() @Min(0) ipvaInsurance: number;
  @IsNumber() @Min(0) licensing: number;
  @IsNumber() @Min(0) tollPerTrip: number;
}

class VariableDto {
  @IsNumber() @Min(0) dieselPrice: number;
  @IsNumber() @Min(0) averageConsumption: number;
  @IsNumber() @Min(0) maintenancePerKm: number;
  @IsNumber() @Min(0) tiresQuantity: number;
  @IsNumber() @Min(0) costPerTireKm: number;
  @IsNumber() @Min(0) lubricants: number;
  @IsNumber() @Min(0) cargoInsurance: number;
  @IsNumber() @Min(0) riskManagement: number;
  @IsNumber() @Min(0) washing: number;
  @IsNumber() @Min(0) packaging: number;
}

export class CreateFreightAdvancedDto {
  @IsString()
  description: string;

  @IsString()
  taxRegime: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsNumber() @Min(0) distanceOutward: number;
  @IsNumber() @Min(0) distanceReturn: number;
  @IsNumber() @Min(0) tripsPerMonth: number;
  @IsNumber() @Min(0) capacity: number;
  @IsNumber() @Min(0) pisCofins: number;
  @IsNumber() @Min(0) icms: number;
  @IsNumber() @Min(0) markup: number;

  @ValidateNested()
  @Type(() => DriverDto)
  driver: DriverDto;

  @ValidateNested()
  @Type(() => CapexDto)
  capex: CapexDto;

  @ValidateNested()
  @Type(() => VariableDto)
  variable: VariableDto;
}
