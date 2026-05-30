import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Freight, AdvancedInput, AdvancedResult } from '../models/freight.model';

@Injectable({ providedIn: 'root' })
export class FreightService {
  private apiUrl = `${environment.apiUrl}/freights`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Freight[]>(this.apiUrl);
  }

  getOne(id: string) {
    return this.http.get<Freight>(`${this.apiUrl}/${id}`);
  }

  createAdvanced(dto: AdvancedInput) {
    return this.http.post<Freight>(`${this.apiUrl}/advanced`, dto);
  }

  previewAdvanced(dto: AdvancedInput) {
    return this.http.post<AdvancedResult>(`${this.apiUrl}/advanced/preview`, dto);
  }

  createSimple(dto: any) {
    return this.http.post<Freight>(`${this.apiUrl}/simple`, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
