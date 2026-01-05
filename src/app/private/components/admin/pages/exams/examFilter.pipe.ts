import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'examFilter',
  standalone: true
})
export class ExamFilterPipe implements PipeTransform {

  transform(exams: any[], search: string, status: string | null): any[] {
    if (!exams) return [];

    return exams.filter(exam => {
      const matchesSearch =
        !search || exam.title.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        !status || exam.status === status;

      return matchesSearch && matchesStatus;
    });
  }
}
