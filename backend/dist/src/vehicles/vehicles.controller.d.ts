import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
export declare class VehiclesController {
    private vehiclesService;
    constructor(vehiclesService: VehiclesService);
    findAll(req: any): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        year: number | null;
        plate: string | null;
        type: string | null;
        capacity: number;
        value: number | null;
        userId: string;
    }[]>;
    findOne(id: string, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        year: number | null;
        plate: string | null;
        type: string | null;
        capacity: number;
        value: number | null;
        userId: string;
    }>;
    create(dto: CreateVehicleDto, req: any): import("@prisma/client").Prisma.Prisma__VehicleClient<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        year: number | null;
        plate: string | null;
        type: string | null;
        capacity: number;
        value: number | null;
        userId: string;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, dto: Partial<CreateVehicleDto>, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        year: number | null;
        plate: string | null;
        type: string | null;
        capacity: number;
        value: number | null;
        userId: string;
    }>;
    remove(id: string, req: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        year: number | null;
        plate: string | null;
        type: string | null;
        capacity: number;
        value: number | null;
        userId: string;
    }>;
}
