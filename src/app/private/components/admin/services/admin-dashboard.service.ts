import { Injectable } from '@angular/core';
import { ApiService } from '@shared/services/api.service';

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {

  constructor(private api: ApiService) {}

  getStats() {
    return this.api.get<any>('/v1/admin/dashboard');
  }

  getRecentActivity() {
   return this.api.get<any>('/admin/dashboard/activity');
  }
}
