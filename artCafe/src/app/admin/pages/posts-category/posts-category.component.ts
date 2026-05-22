
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { PostService } from '../../../services/posts/posts.service';
import { Post } from '../../../models/post';
import { SideboardPostsAdminComponent } from '../../components/layout/sideboard-posts-admin/sideboard-posts-admin.component';

@Component({
  selector: 'app-posts-category',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    SideboardPostsAdminComponent,

  ],
  templateUrl: './posts-category.component.html',
  styleUrl: './posts-category.component.css'
})
export class PostsCategoryComponent implements OnInit {

  currentPage: number = 1;
  totalPosts: number = 0;
  limit: number = 9;

  isSidebarVisible = false;
  isSmallScreen = false;

  posts: Post[] = [];
  loading = true;
  apiUrl: string ="http://localhost:8080";
  select: string[] = [];


  receivedObject!: any;

  constructor(
    private postService: PostService,
    private router: Router,
    private route: ActivatedRoute,
  
  ) { }

  ngOnInit() {

   
    const categoryId = this.route.snapshot.paramMap.get('id');

    if (categoryId) {
      this.loadPosts(categoryId, this.currentPage, this.limit); // Încarcă posturile pe baza ID-ului categoriei
    }
    this.handleReceivedData(this.receivedObject);
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }


  // Funcția care primește datele trimise de la copil
  handleReceivedData(data: any) {
    this.receivedObject = data;
    console.log('Am primit obiectul de la copil:', data);
    this.updatePostsListAfterDeletion(data); 
  } 

  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  loadPosts(categoryId: string, page: number = 1, limit: number = 10) {
    this.loading = true;

    this.postService.getPostsCategory(categoryId, page, limit).subscribe({
      next: (res) => {
        this.posts = res.posts;
        this.totalPosts = res.totalPosts || res.posts.length;
        this.loading = false;
        this.currentPage = page;
      },
      error: (err) => {
        console.error('Eroare la preluarea postărilor:', err);
        this.loading = false;
      }
    });
  }
////////////////
navigateToPost() {
    if (this.select.length === 1) {
      // Dacă există un singur post selectat, navigăm la pagina detaliilor postului
      const selectedPostId = this.select[0];
      this.router.navigate([`/admin/post-admin/${selectedPostId}`]);
    } else {
      // Dacă sunt mai multe posturi selectate, afișăm un mesaj de eroare
      alert('Te rugăm să selectezi un singur post!');
    }
  }

  onPageChange(page: number) {
    const categoryId = this.route.snapshot.paramMap.get('id');
    if (categoryId) {
      this.loadPosts(categoryId, page, this.limit);
    }
  }

  handleSelect(event: any, id: string) {

    const isChecked = event.checked || event.target?.checked;
    if (isChecked) {
      if (!this.select.includes(id)) this.select.push(id);
    } else {
      this.select = this.select.filter(selectedId => selectedId !== id);
    }
    console.log('✔️ Postări selectate:', this.select);
  }

 
    updatePostsListAfterDeletion(receivedObject: string[]): void {
      this.posts = this.posts.filter(post => !receivedObject.includes(post.id));
      console.log('Posturi rămase după ștergere:', this.posts);
    }
    
}

