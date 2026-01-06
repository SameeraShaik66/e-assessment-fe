import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-profile.html',
  styleUrls: ['./student-profile.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentProfileComponent implements OnInit {
  profileForm!: FormGroup;
  
  profileImageUrl = signal<string | null>(null);
  profileImageFile = signal<File | null>(null);
  resumeFile = signal<File | null>(null);
  resumeFileName = signal<string | null>(null);
  resumeLastUpdated = signal<string>('');

  colleges = [
    'Massachusetts Institute of Technology',
    'Harvard University',
    'Stanford University',
    'University of California, Berkeley',
    'Carnegie Mellon University',
    'Princeton University',
    'Yale University',
    'Columbia University'
  ];

  branches = [
    'Computer Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Chemical Engineering',
    'Aerospace Engineering',
    'Biomedical Engineering',
    'Data Science',
    'Information Technology',
    'Software Engineering'
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      mobileNumber: ['', [Validators.required]],
      college: ['', [Validators.required]],
      branch: ['', [Validators.required]]
    });
  }

  onProfileImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.match(/image\/(jpg|jpeg|gif|png)/)) {
        alert('Please select a valid image file (JPG, GIF, or PNG)');
        return;
      }
      
      // Validate file size (800KB)
      if (file.size > 800 * 1024) {
        alert('File size must be less than 800KB');
        return;
      }
      
      this.profileImageFile.set(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.profileImageUrl.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeProfileImage(): void {
    this.profileImageUrl.set(null);
    this.profileImageFile.set(null);
    // Reset file input
    const input = document.getElementById('profile-input') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  }

  onResumeSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.resumeFile.set(file);
      this.resumeFileName.set(file.name);
      this.resumeLastUpdated.set('Updated just now');
    }
  }

  triggerProfileUpload(): void {
    const input = document.getElementById('profile-input') as HTMLInputElement;
    input?.click();
  }

  triggerResumeUpload(): void {
    const input = document.getElementById('resume-input') as HTMLInputElement;
    input?.click();
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      const formData = {
        ...this.profileForm.value,
        profileImage: this.profileImageFile(),
        resume: this.resumeFile()
      };
      console.log('Form submitted:', formData);
      // TODO: Implement API call to save profile
      alert('Profile updated successfully!');
    } else {
      this.profileForm.markAllAsTouched();
    }
  }
}

