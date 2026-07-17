import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Activity {
  user: string;
  action: string;
  time: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  // Start with some initial/fallback realistic data
  private activitiesSubject = new BehaviorSubject<Activity[]>([
    { user: 'Rahul Sharma', action: 'Created new travel request', time: 'Just now' },
    { user: 'Priya Singh', action: 'Approved trip to Mumbai', time: '5 mins ago' },
    { user: 'Amit Kumar', action: 'Processed reimbursement', time: '10 mins ago' }
  ]);

  // Get the stream of activities
  getRealTimeActivities(): Observable<Activity[]> {
    return this.activitiesSubject.asObservable();
  }

  // Add a new activity to the top of the list
  addActivity(activity: Activity) {
    const currentActivities = this.activitiesSubject.value;
    this.activitiesSubject.next([activity, ...currentActivities].slice(0, 10)); // Keep only latest 10
  }
}