import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';


@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private http = inject(HttpClient);
  public baseUrl = "http://localhost:8080/api"

  get<T>(url: string, params?: any) {
    return this.http.get<T>(
      `${this.baseUrl}${url}`,
      { params }
    );
  }

  post<T>(url: string, body: any) {
    return this.http.post<T>(`${this.baseUrl}${url}`, body);
  }

  put<T>(url: string, body: any) {
    return this.http.put<T>(`${this.baseUrl}${url}`, body);
  }

  delete<T>(url: string) {
    return this.http.delete<T>(`${this.baseUrl}${url}`);
  }
}
