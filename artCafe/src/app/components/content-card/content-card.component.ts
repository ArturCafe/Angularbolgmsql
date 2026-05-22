import { Component, EventEmitter, Input, Output, OnInit, AfterViewInit, ViewChildren, QueryList, ElementRef, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Post } from '../../models/post';
import { PostService } from '../../services/posts/posts.service';
import { ComentaryFormComponent } from '../comentary-form/comentary-form.component';
import { AuthuserService } from '../../services/auth/authuser.service';
<<<<<<< HEAD
interface Comment {
  id: string;
  text: string;
  userName: string;
  createdAt: string;
}
=======

>>>>>>> primu-in-lucru
@Component({
  selector: 'app-content-card',
  standalone: true,
  imports: [CommonModule, FormsModule, ComentaryFormComponent, RouterLink],
  templateUrl: './content-card.component.html',
  styleUrls: ['./content-card.component.css']
})


<<<<<<< HEAD

=======
>>>>>>> primu-in-lucru
export class ContentCardComponent implements OnInit, AfterViewInit {
  [x: string]: any;

  @ViewChildren('videoPlayer') videoPlayers!: QueryList<ElementRef<HTMLVideoElement>>;
  
  @Input() posts: Post[] = [];
  @Input() api: string = 'http://localhost:8080/';
  @Output() like = new EventEmitter<Post>();

  user: any;
  commentarytext: string = '';
  
<<<<<<< HEAD
  
comments: Comment[] = []; 

=======
  // Состояние для пагинации комментариев
  comments: any[] = [];
>>>>>>> primu-in-lucru
  currentPage: any = 1;
  hasMore = true;
  loading = false;
  activePostId: string | null = null;
  id: any;
 

  constructor(
     private route: ActivatedRoute,
    private router: Router,
    public authService: AuthuserService,
    public postService: PostService
  ) { }

  ngOnInit(): void {


    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    }

  }
 //this.loadCommentsForPost(post);

  ngOnChanges(changes: SimpleChanges) {
  // Проверяем, что post пришел и он не пустой
  if (changes['post'] && changes['post'].currentValue) {
    const postData = changes['post'].currentValue;
    
<<<<<<< HEAD
    if (postData.id) {
=======
    if (postData._id) {
>>>>>>> primu-in-lucru
      // Сбрасываем loading перед вызовом, на случай если он застрял в true
      this.loading = false; 
      this.loadNextPortion(postData, true);
    }
  }
}

<<<<<<< HEAD
=======


>>>>>>> primu-in-lucru
loadNextPortion(post: any, reset: boolean = false) {
  if (this.loading) return;

  if (reset) {
<<<<<<< HEAD
    this.id = post.id;
    this.comments = [];
    this.hasMore = true;
    this.activePostId = post.id;
  }

  if (!this.hasMore) return;
  this.loading = true;

  // ВАЖНО: передаем ID и текущее количество комментов как offset
  const offset = this.comments.length;

  this.postService.getCommentsByPostId(this.id, offset).subscribe({
    next: (res: any) => {
      const newComments = res || [];

      // Добавляем только если это не дубликаты (хотя offset это решит)
      this.comments = [...this.comments, ...newComments];

      // Если пришло меньше 5, значит база пуста
      this.hasMore = newComments.length === 5;

=======
    this.id = post._id;
    this.comments = [];
    this.hasMore = true;
    this.activePostId = post._id;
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
>>>>>>> primu-in-lucru
      this.loading = false;
    },
    error: () => this.loading = false
  });
}

<<<<<<< HEAD


remooveComment(comment: any , post: any) {
=======
remooveComment(comment: any) {
>>>>>>> primu-in-lucru
  // 1. Сразу спрашиваем подтверждение (по желанию)
  //if (!confirm('Удалить этот комментарий?')) return;

  this.loading = true;

  // 2. Отправляем запрос на удаление по ID
  // Важно: передаем comment._id
<<<<<<< HEAD
  this.postService.deleteCommentById(comment.id).subscribe({
=======
  this.postService.deleteCommentById(comment._id).subscribe({
>>>>>>> primu-in-lucru
    next: (res) => {
      if (res.success) {
        // 3. САМОЕ ВАЖНОЕ: Удаляем комментарий из локального списка
        // Фильтруем массив, оставляя всё, кроме удаленного ID
<<<<<<< HEAD
        this.comments = this.comments.filter(c => c.id !== comment.id);
        

        if (post && post.commentsCount > 0) {
          post.commentsCount--;
        }

=======
        this.comments = this.comments.filter(c => c._id !== comment._id);
        
        // Если хочешь, чтобы пагинация не сбилась, можно уменьшить счетчик
        // Но обычно при удалении одного элемента это не критично
>>>>>>> primu-in-lucru
      }
      this.loading = false;
    },
    error: (err) => {
      console.error('Ошибка при удалении:', err);
      this.loading = false;
    }
  });
}


  handleSubmit(post: any) {
<<<<<<< HEAD
    if (!this.commentarytext || !post?.id || !this.user?.id) return;

    const formData = new FormData();
    formData.append('text', this.commentarytext);
    formData.append('commentPost', post.id);
    formData.append('userComment', this.user.id);
=======
    if (!this.commentarytext || !post?._id || !this.user?._id) return;

    const formData = new FormData();
    formData.append('text', this.commentarytext);
    formData.append('commentPost', post._id);
    formData.append('userComment', this.user._id);
>>>>>>> primu-in-lucru

    this.postService.createCommentsPost(formData).subscribe({
      next: () => {
        this.commentarytext = '';
        // После нового коммента обновляем список с первой порции
        this.loadNextPortion(post, true);
      },
      error: (err) => console.error('Failed to submit comment:', err)
    });
  }

  // Метод для открытия формы и начальной загрузки комментов
  toggleForm(post: Post): void {
    post.isFormVisible = !post.isFormVisible;
<<<<<<< HEAD
    if (post.isFormVisible && post.id) {
=======
    if (post.isFormVisible && post._id) {
>>>>>>> primu-in-lucru
      this.loadNextPortion(post, true);
    }
  }

  ngAfterViewInit(): void {
    const options = {
      root: null,
      threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target as HTMLVideoElement;
        if (!entry.isIntersecting) {
          video.pause();
        }
      });
    }, options);

    this.videoPlayers.changes.subscribe((players: QueryList<ElementRef<HTMLVideoElement>>) => {
      players.forEach(player => observer.observe(player.nativeElement));
    });

    this.videoPlayers.forEach(player => observer.observe(player.nativeElement));
  }

  stopOthers(currentVideo: HTMLVideoElement) {
    const allVideos = document.querySelectorAll('video');
    allVideos.forEach((video: any) => {
      if (video !== currentVideo) {
        video.pause();
      }
    });
  }

  navigateToPost(id: string): void {
    this.router.navigate(['/post', id]);
  }

<<<<<<< HEAD
onLike(post: any): void {
  // 1. Verificare autentificare utilizator
  if (!this.user || !this.user.id) {
    console.warn('User not logged in!');
    return;
  }

  this.loading = true;

  // 2. Apelăm serviciul (transmitem ID-ul postării și ID-ul utilizatorului)
  this.postService.likeds(post.id, this.user).subscribe({
    next: (res) => {
      if (res.success) {
        // 3. Actualizăm direct valorile returnate de serverul MariaDB
        post.likesCount = res.likesCount;
       // post.isLiked = res.isLiked; // 1 pentru activ, 0 pentru inactiv
      }
      this.loading = false;
    },
    error: (err) => {
      console.error('Eroare la procesarea like-ului:', err);
      this.loading = false;
    }
  });
}

  


   showRemove(comment: any): boolean {
  // Если юзер не залогинен — скрываем сразу
  if (!this.user || !this.user.id) return false;

  // Получаем ID автора (проверяем и объект, и строку)
  const authorId = comment.userComment?.id || comment.userComment;
  const currentUserId = this.user.id;


  // Логируем для проверки (потом удалишь)
  // console.log('Current:', currentUserId, 'Author:', authorId);

  // Возвращаем true только если ID совпали ИЛИ юзер — админ (role 1)
  return currentUserId === authorId ;
}
=======
  onLike(post: Post): void {
    this.like.emit(post);
  }
>>>>>>> primu-in-lucru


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

  toggleDescription(post: Post): void {
    post.isDescriptionVisible = !post.isDescriptionVisible;
  }
}



<<<<<<< HEAD
=======

>>>>>>> primu-in-lucru
