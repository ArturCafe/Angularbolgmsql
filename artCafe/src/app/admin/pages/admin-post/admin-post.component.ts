import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

import { HttpClient } from '@angular/common/http';
import { PostService } from '../../../services/posts/posts.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-post',
  standalone: true, // Добавлено для корректной работы imports
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-post.component.html',
  styleUrl: './admin-post.component.css'
})
export class AdminPostComponent implements OnInit {
  post: any;
  api: string = "http://localhost:8080";
  comments: any;
  postId: string | null = null;
  visible = false;
  modalType: 'name' | 'description' | 'media' | null = null;

  tempValue: string = '';
  selectedFile: File | null = null;

  isSidebarVisible: any;
  isMobile: any;
  paginationRange: any;
 

  constructor(
    private postService: PostService,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.postId = this.route.snapshot.paramMap.get('id');
  
if (this.postId) {
    this.getPost(this.postId);
  }

  }

   
getPost(id: string) {
  // 3. Используем 'id', который пришел в скобках выше
  this.postService.getPostById(id).subscribe({
    next: (res: any) => {
      this.post = res.post;
    },
    error: (err) => console.error('Ошибка:', err)
  });
}
    

   

  openModal(type: 'name' | 'description' | 'media') {
    this.modalType = type;
    this.visible = true;
    if (type === 'name') this.tempValue = this.post?.name;
    if (type === 'description') this.tempValue = this.post?.description;
  }


  handleUpdatePost() {
  //  const postId = this.route.snapshot.paramMap.get('id');
    if (!this.postId) return;
    const formData = new FormData();

    if (this.modalType === 'name') formData.append('name', this.tempValue);
    if (this.modalType === 'description') formData.append('description', this.tempValue);
   // Обновление медиа (фото ИЛИ видео)
  if (this.modalType === 'media' && this.selectedFile) {
    const fileType = this.selectedFile.type;

    if (fileType.startsWith('image/')) {
      // Если это картинка, шлем в поле 'photo'
      formData.append('photo', this.selectedFile);
    } else if (fileType.startsWith('video/')) {
      // Если это видео, шлем в поле 'video'
      formData.append('video', this.selectedFile);
    }
  }

    this.postService.updatePost(this.postId, formData).subscribe({
      next: (res: any) => {
        this.post = res.post;
         if (this.postId) {
    this.getPost(this.postId); 
  }
        this.closeModal();
      },
      error: (err) => console.error(err)
    });
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  closeModal() {
    this.visible = false;
    this.modalType = null;
    this.selectedFile = null;
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }
}
