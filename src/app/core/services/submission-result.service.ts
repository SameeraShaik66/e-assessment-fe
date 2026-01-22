import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface SubmissionStats {
  attempted: number;
  markedForReview: number;
  notAttempted: number;
}

@Injectable({ providedIn: 'root' })
export class SubmissionResultService {

  private statsSubject = new BehaviorSubject<SubmissionStats | null>(null);

  setStats(stats: SubmissionStats) {
    this.statsSubject.next(stats);
  }

  getStats() {
    return this.statsSubject.asObservable();
  }

  clear() {
    this.statsSubject.next(null);
  }
}
