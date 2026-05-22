import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from '../../models/category';
import { map, tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  
 
  private apiUrl = 'http://localhost:8080/api/v1';

  constructor(private http: HttpClient) { }



getAll(): Observable<Category[]> {
  return this.http.get<{ category: Category[] }>(`${this.apiUrl}/category/get-category`)
    .pipe(map(response => response.category)); // Map to get the 'category' array
}



  create(category: { name: string }): Observable<Category> {
    return this.http.post<Category>(`${this.apiUrl}/category/create-category`, category);
  }

  update(id: string, category: { name: string }): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/category/update-category/${id}`, category);
  } 

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/category/delete-category/${id}`);
  }
  
 
}
