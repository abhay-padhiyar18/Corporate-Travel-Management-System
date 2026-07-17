import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ItineraryItem } from '../models/travel-request.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ItineraryService {

  private apiUrl = `${environment.apiBaseUrl}/itinerary`;

  constructor(
    private http: HttpClient
  ) { }

  createItinerary(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateItinerary(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  deleteItinerary(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getItinerariesByRequestId(requestId: number): Observable<ItineraryItem[]> {
    return this.http.get<ItineraryItem[]>(`${this.apiUrl}/request/${requestId}`);
  }

}