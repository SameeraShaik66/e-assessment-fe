import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'examFilter'
})
export class ExamFilterPipe implements PipeTransform {

  transform(
    exams: any[],
    searchText: string,
    status: string | null
  ): any[] {

    if (!exams) return [];

    let filtered = exams;

    // 🔹 STATUS FILTER
    if (status && status !== 'All') {
      filtered = filtered.filter(exam => exam.status === status);
    }

    // 🔹 SEARCH FILTER
    if (searchText) {
      const text = searchText.toLowerCase();
      filtered = filtered.filter(exam =>
        exam.title.toLowerCase().includes(text)
      );
    }

    return filtered;
  }
}
