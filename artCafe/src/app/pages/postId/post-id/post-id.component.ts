import { CommonModule } from '@angular/common';
 import { take } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { PostService } from '../../../services/posts/posts.service';
import { ComentaryFormComponent } from "../../../components/comentary-form/comentary-form.component";
import { AuthuserService } from '../../../services/auth/authuser.service';
import { Post } from '../../../models/post';


@Component({
  selector: 'app-posts-id',
  imports: [CommonModule, ComentaryFormComponent],
  templateUrl: './post-id.component.html',
  styleUrl: './post-id.component.css'
})

export class PostIdComponent implements OnInit {
  isDescriptionVisible: boolean= false;
  // 1. Основные данные
  post: any;
  postId: string | null = null;
  user: any = null;
  api = 'http://localhost:8080';

  // 2. Состояние комментариев
  comments: any[] = []; // Удалил дубликат объявления ниже
  loading = false;
  hasMore = true;
  activePostId: string | null = null;
  commentarytext: string = '';
  id: any;
  
  

 constructor(
    config: NgbModalConfig,
    private modalService: NgbModal,
    private postService: PostService,
    private authService: AuthuserService,
    private route: ActivatedRoute, private http: HttpClient) {
    config.backdrop = 'static';
		config.keyboard = false;
    }



  ngOnInit(): void {

   this.user = this.authService.getUser();

  if (this.user) {
  
  } else {
    console.log('No user found or token expired');
  }

 
    const postId = this.route.snapshot.paramMap.get('id');
    this.postId = postId;  
    this.loadPost(postId);

   
  }


remooveComment(comment: any) {

  //if (!confirm('Удалить этот комментарий?')) return;

  this.loading = true;

  this.postService.deleteCommentById(comment._id).subscribe({
    next: (res) => {
      if (res.success) {
        // 3. САМОЕ ВАЖНОЕ: Удаляем комментарий из локального списка
        // Фильтруем массив, оставляя всё, кроме удаленного ID
        this.comments = this.comments.filter(c => c._id !== comment._id);
        
        // Если хочешь, чтобы пагинация не сбилась, можно уменьшить счетчик
        // Но обычно при удалении одного элемента это не критично
      }
      this.loading = false;
    },
    error: (err) => {
      console.error('Ошибка при удалении:', err);
      this.loading = false;
    }
  });
}


addLike(post: Post): void {
    if (!this.user || !this.user.id) {
      console.warn('User not logged in!');
      return;
    }
  
    const userId = this.user._id;
    const alreadyLiked = post.likes.includes(userId);
  
    // Trimitere la backend
    this.postService.likeds(post.id, userId).subscribe({
      next: () => {
        if (alreadyLiked) {
          // UNLIKE confirmat
          post.likes = post.likes.filter(id => id !== userId);
         // console.log('Post unliked');
        } else {
          // LIKE confirmat
          post.likes.unshift(userId);
         // console.log('Post liked');
        }
      },
      error: (err: any) => {
        console.error('Eroare la like:', err);
      }
    });
  }

   

  handleSubmit() {

    if (!this.commentarytext || !this.postId) {
      console.warn('Missing comment text or post ID.');
      return;
    }

 
    const formData = new FormData();
    formData.append('text', this.commentarytext); // Adaugă textul comentariului
    formData.append('commentPost', this.postId); // Adaugă ID-ul postării
    formData.append('userComment', this.user.id);

    this.postService.createCommentsPost(formData).subscribe({
      next: (res) => {
       
        this.commentarytext = ''; // Curăță câmpul de input
         this.loadNextPortion( this.post , true);
      //  this.loadComments(this.postId); // Reîncarcă postarea pentru a actualiza comentariile
  
      },
      error: (err) => {
        console.error('Failed to submit comment:', err);
      },
    });
  }
  

<<<<<<< HEAD
 
  
  loadComments(postId: string): void {
    this.postService.getCommentsByPostId(postId).subscribe({
      next: (res) => {
        console.log('Comments loaded:', res);
        if (Array.isArray(res)) {
          this.comments = res; // Ensure you're assigning an array to 'comments'
        } else {
          console.warn('Comments are not in array format:', res);
        }
      },
      error: (err) => {
        console.error('Error loading comments:', err);
      }
    });
=======
loadNextPortion(post: any, reset: boolean = false) {
  if (this.loading) return;

  if (reset) {
    this.id = post._id;
    this.comments = [];
    this.hasMore = true;
    this.activePostId = post._id;
>>>>>>> primu-in-lucru
  }

  if (!this.hasMore) return;

  this.loading = true;

  // Отправляем ID и сколько пропустить (this.comments.length)
  this.postService.getCommentsByPostId(this.id, this.comments.length).subscribe({
    next: (res) => {
      this.comments = [...this.comments, ...res.comments];

      // Если сервак прислал меньше 5 — значит всё, финиш
      if (res.comments.length < 5) {
        this.hasMore = false;
      }
      this.loading = false;
    },
    error: () => this.loading = false
  });
}

 
  showRemove(comment: any): boolean {
  // Если юзер не залогинен — скрываем сразу
  if (!this.user || !this.user._id) return false;

  // Получаем ID автора (проверяем и объект, и строку)
  const authorId = comment.userComment?._id || comment.userComment;
  const currentUserId = this.user._id;


  // Логируем для проверки (потом удалишь)
  // console.log('Current:', currentUserId, 'Author:', authorId);

  // Возвращаем true только если ID совпали ИЛИ юзер — админ (role 1)
  return currentUserId === authorId ;
}



loadPost(id: string): void {
  if (!id) return;
  
  this.postService.getPostById(id)
    .pipe(take(1)) // Автоматически "отпишется" после получения данных
    .subscribe({
      next: (res:  any) => this.post = res.post,
      error: (err) => console.error('Ошибка загрузки поста:', err)
    });
}

  toggleForm(post: Post): void {
    post.isFormVisible = !post.isFormVisible;
    if (post.isFormVisible && post._id) {
      this.loadNextPortion(post, true);
    }
  }
  open(content: any) {
		this.modalService.open(content);
	}
 
   toggleDescription(): void {
      // Schimbă starea descrierii (vizibilitate)
        this.isDescriptionVisible = !this.isDescriptionVisible;
    }
  



}