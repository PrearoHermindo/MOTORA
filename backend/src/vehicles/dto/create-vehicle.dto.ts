import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  plate?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsNumber()
  year?: number;

  @IsNumber()
  @Min(0)
  capacity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;
}
