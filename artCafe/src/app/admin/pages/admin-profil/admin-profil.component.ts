import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { AdminSideboardComponent } from '../../components/layout/admin-sideboard/admin-sideboard.component';
import { Router } from '@angular/router';
import { AuthuserService } from '../../../services/auth/authuser.service';

@Component({
  selector: 'app-admin-profil',
  imports: [FormsModule, CommonModule, ReactiveFormsModule, AdminSideboardComponent],
  templateUrl: './admin-profil.component.html',
  styleUrl: './admin-profil.component.css'
})
export class AdminProfilComponent implements OnInit {

  profileForm: FormGroup; // ❗ NU mai lăsăm undefined
  avatar: File | null = null;
  avatarPreviewUrl: string | null = null;
  apiUrl = environment.urlBackend;
   apiImg = "http://localhost:8080"

  file: File | null = null;
  isFileUploaded: boolean = false;
  isLoading: boolean = false;
  errorMessage = '';
  successMessage = '';
  user: any;
  isFileUploadShcange: boolean = false;
  toastr: any;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    public authService: AuthuserService
   // private router: Router
  ) {
    // ✔️ FORMULARUL EXISTĂ IMEDIAT
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

ngOnInit(): void {
  const userPayload = this.authService.getUser();
   
  if (userPayload) {
    this.user = userPayload;
    
    // Деструктуризация с проверкой
    const { name, email, phone, address, avatar } = this.user;

    this.profileForm.patchValue({
      name: name || '',
      email: email || '',
      phone: phone || '',
      address: address || ''
    });

    // ИСПРАВЛЕННЫЙ ПУТЬ: проверяем, если аватар уже является полной ссылкой (base64) или именем файла
    if (avatar) {
      // Если в БД хранится только имя файла (например "123.jpg")
    this.avatarPreviewUrl = `${this.apiImg}/uploads/avatar/${avatar}` ;
    // this.avatarPreviewUrl =avatar ? `${this.apiImg}/uploads/avatar/${this.user.avatar}`:`${this.apiImg}/uploads/avatar/${avatar}`;
      this.isFileUploaded = true; // Чтобы кнопка сразу была "Schimbă Avatarul"
    }
  }
}


  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.file = file;
      this.avatar = file;
      this.isLoading = true;

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        this.avatarPreviewUrl = reader.result as string;
        this.isFileUploaded = true;
        this.isFileUploadShcange = true;
        this.isLoading = false;
      };
    }
  }

  handleUpdate(): void {
  if (this.profileForm.invalid) {
    this.errorMessage = 'Please fill out all required fields.';
    return;
  }

<<<<<<< HEAD
    const formData = new FormData();
    formData.append('id', this.user.id);
    formData.append('name', this.profileForm.get('name')?.value);
    formData.append('email', this.profileForm.get('email')?.value);
    formData.append('phone', this.profileForm.get('phone')?.value);
    formData.append('address', this.profileForm.get('address')?.value);
=======
  this.isLoading = true;
  const formData = new FormData();
  
  // Folosim getRawValue() sau mapăm manual
  formData.append('id', this.user._id);
  formData.append('name', this.profileForm.value.name);
  formData.append('email', this.profileForm.value.email);
  formData.append('phone', this.profileForm.value.phone);
  formData.append('address', this.profileForm.value.address);
>>>>>>> primu-in-lucru

  if (this.avatar) {
    formData.append('avatar', this.avatar);
  }

  this.authService.updateProfile(formData).subscribe({
    next: (response) => {
      this.isLoading = false;
      if (response?.updatedProfile) {
        this.user = response.updatedProfile;
        localStorage.setItem('user', JSON.stringify(this.user));
        this.showMessage('success', 'Profile updated successfully!');
      }
    },
    error: (err) => {
      this.isLoading = false;
      this.showMessage('error', err.error?.message || 'Something went wrong.');
      this.toastr.error('Update failed');
    }
  });
}
  showMessage(type: 'success' | 'error', msg: string) {
    if (type === 'success') this.successMessage = msg;
    else this.errorMessage = msg;

    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 3000);
  }
//updatedProfile


handleImgError(event: any) {
  event.target.src = 'assets/noPosts.jpeg'; // Заглушка, если файл не найден по URL
}


}
