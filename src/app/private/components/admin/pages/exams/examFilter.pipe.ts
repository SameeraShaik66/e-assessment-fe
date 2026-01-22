import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'examFilter'
})
export class ExamFilterPipe implements PipeTransform {

  transform(exams: any[], searchText: string, status: string | null): any[] {
    if (!exams) return [];

    return exams.filter(exam => {
      const matchesText =
        !searchText ||
        exam.title.toLowerCase().includes(searchText.toLowerCase());

      const matchesStatus =
        !status || exam.status === status;

      return matchesText && matchesStatus;
    });
  }
}
