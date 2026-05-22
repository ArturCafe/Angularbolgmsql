
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Post } from '../../models/post';
import { Posts } from '../../models/posts';

@Injectable({ providedIn: 'root' })

export class PostService {
 

  constructor(private http: HttpClient) { }

  private apiUrl = 'http://localhost:8080/api';
  
   deleteCommentById(id: string) {
  // Запрос будет типа: /comments/123?skip=5&limit=5
  return this.http.delete<any>(`${this.apiUrl}/v1/posts/delete-comments/${id}`);
}


  deleteCommentById(id: string) {
  // Запрос будет типа: /comments/123?skip=5&limit=5
  return this.http.delete<any>(`${this.apiUrl}/v1/posts/delete-comments/${id}`);
}


 getPostById(id: 
  string): Observable<{}> {
    return this.http.get<{ post: Post }>(`${this.apiUrl}/v1/posts/get-post/${id}`);
  }

  /////
  createCommentsPost(formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/v1/posts/create-comment`, formData);
  }
<<<<<<< HEAD
//////////////
  
  getCommentsByPostId(id: string, offset: number = 0) {
  // Отправляем offset как query параметр
  return this.http.get(`${this.apiUrl}/v1/posts/get-comments/${id}?offset=${offset}`);
=======

 ////////////////////////////
 
getCommentsByPostId(postId: string, skip: number) {
  // Запрос будет типа: /comments/123?skip=5&limit=5
  return this.http.get<any>(`${this.apiUrl}/v1/posts/comments/${postId}?skip=${skip}&limit=5`);
>>>>>>> primu-in-lucru
}



  createVideoPost(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/v1/posts/create-videopost`, formData);
  }

  createPhotoPost( formData: FormData): Observable<any> {

    
    return this.http.post<any>(`${this.apiUrl}/v1/posts/create-photopost`, formData);
  }




  getAll(offset: number, limit: number,categoryId?: string, name?: string): Observable<any> {
    const params = new HttpParams()
      .set('currentPage', (offset / limit + 1).toString())  // Calculate page number
      .set('limit', limit.toString())
        .set('category', categoryId || '')                    // Optional category filter
      .set('name', name || '');                              // Optional search term for name

    return this.http.get<any>(`${this.apiUrl}/v1/posts/get-posts`, { params });
  }


  getPostsCategory(categoryId: string, page: number = 1,


    limit: number = 10): Observable<Posts> {
    console.log(categoryId);

    return this.http.get<Posts>(
      `${this.apiUrl}/v1/posts/getcategory-posts/${categoryId}?page=${page}&limit=${limit}`
    );
  }


  updatePost(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/v1/posts/update-post/${id}`, formData);
  }

  updateVideo(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/v1/posts/update-video/${id}`, formData);
  }



  deletePost(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/v1/posts/delete-post/${id}`);
  }

  // Metoda pentru ștergerea posturilor multiple
  deletePosts(selectedIds: string[]): Observable<any> {
    return this.http.delete(`${this.apiUrl}/v1/posts/delete-posts`, {
      body: { selectedIds }
    });
  }



likeds(id: string, user: string) {
  return this.http.put<Post>(`${this.apiUrl}/v1/posts/like-post/${id}`, 
    { user });
}

  





}
