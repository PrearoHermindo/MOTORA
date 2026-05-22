import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Vehicle, CreateVehicleDto } from '../models/vehicle.model';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private apiUrl = `${environment.apiUrl}/vehicles`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Vehicle[]>(this.apiUrl);
  }

  getOne(id: string) {
    return this.http.get<Vehicle>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateVehicleDto) {
    return this.http.post<Vehicle>(this.apiUrl, dto);
  }

  update(id: string, dto: Partial<CreateVehicleDto>) {
    return this.http.patch<Vehicle>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
