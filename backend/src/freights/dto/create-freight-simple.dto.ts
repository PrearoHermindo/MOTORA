import { IsString, IsNumber, Min } from 'class-validator';

export class CreateFreightSimpleDto {
  @IsString()
  description: string;

  @IsString()
  taxRegime: string;

  @IsNumber()
  @Min(0)
  kmTotal: number;

  @IsNumber()
  @Min(0)
  capacity: number;

  @IsNumber()
  @Min(0)
  dieselPrice: number;

  @IsNumber()
  @Min(0)
  averageConsumption: number;

  @IsNumber()
  @Min(0)
  toll: number;

  @IsNumber()
  @Min(0)
  fixedCostMonth: number;

  @IsNumber()
  @Min(0)
  markup: number;
}
