
import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { PostService } from '../../../services/posts/posts.service';
import { CategoryService } from '../../../services/category/category.service';
import { AuthuserService } from '../../../services/auth/authuser.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Category } from '../../../models/category';
import { AdminSideboardComponent } from '../../components/layout/admin-sideboard/admin-sideboard.component';
// ... остальные импорты

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [AdminSideboardComponent, CommonModule, FormsModule],
  templateUrl: './create-post.component.html',
  styleUrls: ['./create-post.component.css'],
})
export class CreatePostComponent implements OnInit {
  name = '';
  description = '';
  category = '';
  photo: FileList | null = null;
  loading = false;
  categories: Category[] = [];
  isSidebarVisible = false;
  isMobile = false;
  user: any;

  constructor(
    private postService: PostService,
    private categoryService: CategoryService,
    private authService: AuthuserService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  // Автоматическое отслеживание размера экрана
  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = window.innerWidth < 768;
  }

  ngOnInit(): void {
    this.isMobile = window.innerWidth < 768;
    this.loadCategories();
    
    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    } else {
      this.toastr.warning('Session expired. Please login again.');
      this.router.navigate(['/login']);
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories = data,
      error: () => this.toastr.error('Error loading categories')
    });
  }

  onFileChange(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.photo = files;
    }
  }

  createPost(): void {
    // Базовая валидация
    if (!this.name || !this.category || !this.photo) {
      this.toastr.warning('Please fill all required fields and select a file.');
      return;
    }

    if (!this.user?.id) {
      this.toastr.error('User information missing.');
      return;
    }

    this.loading = true;
    const formData = new FormData();

    // Добавляем файлы
    Array.from(this.photo).forEach((file) => {
      formData.append('photo', file);
    });

    formData.append('name', this.name);
    formData.append('description', this.description);
    formData.append('category', this.category);
    formData.append('postedBy', this.user.id);

    this.postService.createPhotoPost(formData).subscribe({
      next: () => {
        this.toastr.success('Post created successfully');
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(err.error?.message || 'Something went wrong');
        this.loading = false;
      },
      complete: () => this.loading = false
    });
  }

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }
}
