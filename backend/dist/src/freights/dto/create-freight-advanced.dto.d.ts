declare class DriverDto {
    calculateDriver: boolean;
    salary: number;
    hazardPay: number;
    dailyAllowance: number;
    healthInsurance: number;
    foodAllowance: number;
    lifeInsurance: number;
    bonus: number;
    productivityBonus: number;
}
declare class CapexDto {
    truckValue: number;
    truckPis: number;
    truckIcms: number;
    truckDepreciation: number;
    truckSelic: number;
    trailerValue: number;
    trailerPis: number;
    trailerIcms: number;
    trailerDepreciation: number;
    trailerSelic: number;
    adminCost: number;
    ipvaInsurance: number;
    licensing: number;
    tollPerTrip: number;
}
declare class VariableDto {
    dieselPrice: number;
    averageConsumption: number;
    maintenancePerKm: number;
    tiresQuantity: number;
    costPerTireKm: number;
    lubricants: number;
    cargoInsurance: number;
    riskManagement: number;
    washing: number;
    packaging: number;
}
export declare class CreateFreightAdvancedDto {
    description: string;
    taxRegime: string;
    vehicleId?: string;
    distanceOutward: number;
    distanceReturn: number;
    tripsPerMonth: number;
    capacity: number;
    pisCofins: number;
    icms: number;
    markup: number;
    driver: DriverDto;
    capex: CapexDto;
    variable: VariableDto;
}
export {};
