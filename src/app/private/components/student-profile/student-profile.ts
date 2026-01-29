
import { ChangeDetectionStrategy, Component, ChangeDetectorRef, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProfileService, StudentProfile } from '../../../core/services/profile.service';
import { AuthService } from '../../../core/services/auth.services';
import { MessageModule } from 'primeng/message';

type MessageSeverity = 'success' | 'error';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MessageModule],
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
  isEditMode = signal<boolean>(false);

  // GLOBAL MESSAGE (BACKEND ONLY)
  showGlobalMessage = false;
  messageText = '';
  messageSeverity: MessageSeverity = 'success';

  colleges = signal<string[]>([
    'Massachusetts Institute of Technology',
    'Harvard University',
    'Stanford University',
    'University of California, Berkeley',
    'Carnegie Mellon University',
    'Princeton University',
    'Yale University',
    'Columbia University'
  ]);

  branches = signal<string[]>([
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
  ]);

  constructor(private fb: FormBuilder, private profileService: ProfileService, private auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      fullName: [{value: '', disabled: true}, [Validators.required]],
      email: [{value: '', disabled: true}, [Validators.required, Validators.email]],
      mobileNumber: [{value: '', disabled: true}, [Validators.required, Validators.pattern(/^\d{10}$/)]],
      college: [{value: '', disabled: true}, [Validators.required]],
      collegeBranch: [{value: '', disabled: true}, [Validators.required]]
    });

    // Fetch profile data on init
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (profile: StudentProfile) => {
        // Add collegeName to colleges array if not present
        if (profile.collegeName && !this.colleges().includes(profile.collegeName)) {
          this.colleges.set([...this.colleges(), profile.collegeName]);
        }
        // Add branchName to branches array if not present
        if (profile.branchName && !this.branches().includes(profile.branchName)) {
          this.branches.set([...this.branches(), profile.branchName]);
        }
        this.profileForm.patchValue({
          mobileNumber: profile.mobileNumber,
          college: profile.collegeName,
          collegeBranch: profile.branchName
        });
        this.resumeLastUpdated.set(`Last updated: ${new Date(profile.resumeUpdatedAt).toLocaleDateString()}`);
      },
      error: (error: any) => {
        console.error('Error loading profile:', error);
        // Handle error appropriately
      }
    });

    // Load fullname and email from user object
    const user = this.auth.getLoggedInUserDetails() as any;
    if (user) {
      this.profileForm.patchValue({
        fullName: user.fullname,
        email: user.email
      });
    }
  }

  toggleEditMode(): void {
    this.isEditMode.set(!this.isEditMode());
    if (this.isEditMode()) {
      // Enable only editable fields
      this.profileForm.get('mobileNumber')?.enable();
      this.profileForm.get('college')?.enable();
      this.profileForm.get('collegeBranch')?.enable();
    } else {
      this.profileForm.disable();
    }
    this.cdr.markForCheck();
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
      // Map form data to API expected format
      const apiData: any = {
        mobileNumber: this.profileForm.value.mobileNumber,
        collegeName: this.profileForm.value.college,
        collegeBranch: this.profileForm.value.collegeBranch,
        resumeUrl: this.resumeFileName() || ''
      };

      console.log('Sending profile data:', apiData);

      this.profileService.updateProfile(apiData).subscribe({
        next: (updatedProfile: StudentProfile) => {
          this.isEditMode.set(false);
          this.profileForm.disable();
          this.resumeLastUpdated.set(`Last updated: ${new Date(updatedProfile.resumeUpdatedAt).toLocaleDateString()}`);
          // Reload profile data to reflect changes
          this.loadProfile();
          this.showBackendMessage('Profile Updated Successfully', 'success');
        },
        error: (error: any) => {
          console.error('Error updating profile:', error);
          this.showBackendMessage('Failed to update profile. Please try again.', 'error');
        }
      });
    } else {
      this.profileForm.markAllAsTouched();
    }
  }

  private showBackendMessage(message: string, severity: MessageSeverity) {
    this.messageText = message;
    this.messageSeverity = severity;
    this.showGlobalMessage = true;
    this.cdr.markForCheck();
  }
}