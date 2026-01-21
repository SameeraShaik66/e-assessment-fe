import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminProfileService } from '../../services/admin-profile.service';
import { AdminProfile } from '../../models/admin-profile.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class AdminProfileComponent {

  selectedTab: string = 'about';
  isDragOver = false;
  hasResume = false;
  showEditModal = false;

  // Edit modal form model
  editData = {
    name: '',
    email: '',
    phone: '',
    linkedin: ''
  };

  // Initial profile (used if backend not available)
  profile: AdminProfile = {
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '(555) 123-4567',
    role: 'Software Engineer',
    about: 'Motivated developer specializing in Angular & Spring Boot.',
    linkedin: 'linkedin.com/in/johndoe',
    completion: 80,
    skills: ['Angular', 'Java', 'Spring Boot', 'MySQL'],
   education: [
  { degree: 'B.Tech CSE', university: 'XYZ University', year: '2024' },
  { degree: 'Intermediate (MPC)', university: 'ABC Junior College', year: '2020' },
  { degree: 'SSC', university: 'Govt High School', year: '2018' }
],

    experience: [
     {role: 'Intern',
      company: 'ABC Technologies',
      years: '2023'}
    ],
    resume: null
  };

  constructor(private service: AdminProfileService) {}

  ngOnInit() {
    this.tryLoadFromBackend();
  }

  // Try loading from backend → if fails, use mock UI
  tryLoadFromBackend() {
    this.service.getProfile().subscribe({
      next: (res: AdminProfile) => {
        this.profile = res;
        this.hasResume = !!res.resume;
      },
      error: () => console.warn('Backend offline — using mock profile')
    });
  }

  selectTab(tab: string) {
    this.selectedTab = tab;
  }

  // Resume upload (frontend preview + backend integration)
  onFileSelect(event: any) {
    const file = event.target.files?.[0];
    if (file) this.uploadResume(file);
  }

  uploadResume(file: File) {
    this.profile.resume = {
      fileName: file.name,
      uploadedDate: new Date().toLocaleDateString()
    };
    this.hasResume = true;

    this.service.uploadResume(file).subscribe({
      next: () => console.log('Uploaded to backend'),
      error: () => console.warn('Backend not ready, using UI preview')
    });
  }

  downloadResume() {
    if (!this.profile.resume) return;

    const blob = new Blob(['resume placeholder'], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.profile.resume.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Drag & Drop resume support
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    const file = event.dataTransfer?.files[0];
    if (file) this.uploadResume(file);
  }

  // ------------ EDIT PROFILE MODAL ------------

  openEdit() {
    this.editData = {
      name: this.profile.name,
      email: this.profile.email,
      phone: this.profile.phone,
      linkedin: this.profile.linkedin
    };
    this.showEditModal = true;
  }

  closeEdit() {
    this.showEditModal = false;
  }

  saveEdit() {
    this.profile.name = this.editData.name;
    this.profile.email = this.editData.email;
    this.profile.phone = this.editData.phone;
    this.profile.linkedin = this.editData.linkedin;

    // TODO: integrate backend:
    // this.service.updateProfile(this.profile).subscribe()

    this.showEditModal = false;
  }
}
