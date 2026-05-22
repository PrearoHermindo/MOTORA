import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
export declare class VehiclesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(userId: string): import("@prisma/client").Prisma.PrismaPromise<{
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
    findOne(id: string, userId: string): Promise<{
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
    create(userId: string, dto: CreateVehicleDto): import("@prisma/client").Prisma.Prisma__VehicleClient<{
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
    update(id: string, userId: string, dto: Partial<CreateVehicleDto>): Promise<{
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
    remove(id: string, userId: string): Promise<{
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
