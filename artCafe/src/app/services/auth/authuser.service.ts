import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';


@Injectable({
  providedIn: 'root'
})
export class AuthuserService {

  private userSubject = new BehaviorSubject<any>(null);
  user$ = this.userSubject.asObservable();
  
  private api = 'http://localhost:8080/api/v1';



  
  constructor(private http: HttpClient) {
    this.loadUserFromToken();
  }

  private getToken(): string | null {
    return localStorage.getItem('token');
  }

 

  private loadUserFromToken() {
    const token = this.getToken();

    if (!token || token === 'null' || token === 'undefined' || token.split('.').length !== 3) {
      this.userSubject.next(null);
      return;
    }

    const user = this.decodeToken(token);
    this.userSubject.next(user);
  }

  private decodeToken(token: string): any {
    if (!token) return null;

    try {
      const decoded = jwtDecode(token); // folosim jwt-decode
  
      return decoded;
    } catch (e) {
      console.error('Decodarea token-ului a eșuat', e);
      return null;
    }
  }



    getUser() {
    return this.userSubject.value;
  }

  isAuthenticatedd() {
    return !!this.userSubject.value;
  }

  



  headerall: HttpHeaders | Record<string, string | string[]> | undefined;
  headerAdmin: HttpHeaders | Record<string, string | string[]> | undefined;
  params: HttpParams | Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined;
  currentUser: any ;

  


  // Salvăm user-ul în localStorage
  setUserlocal(token: string): void {
    const decodedUser = this.decodeToken(token);  // Decodăm token-ul pentru a obține utilizatorul
    
    if (decodedUser) {
      // Salvăm utilizatorul decodat în localStorage
      localStorage.setItem('user', JSON.stringify(decodedUser));
      console.log('Utilizator salvat în localStorage:', decodedUser);
    } else {
      console.error('Decodarea token-ului a eșuat');
    }
  }
//?
isAuthenticated(): boolean {
    const token = localStorage.getItem('token');

    if (!token || token.split('.').length !== 3) {
      return false;
    }

    return true;
  }


  
 

  registerService(body: any) {
    return this.http.post(`${this.api}/auth/register`, body);
  }

  login(body: any) {
    return this.http.post(`${this.api}/auth/login`, body);
  }

 
     getUsers(): Observable<any> {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

     return this.http.get(`${this.api}/auth/get-users`, { headers });
   }

deleteUser(userId: string): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  
  // Отправляем DELETE запрос с ID в URL
  return this.http.delete(`${this.api}/auth/delete-user/${userId}`, { headers });
}
 

   updateProfile(body: any): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  
    return this.http.put(`${this.api}/auth/update-profile`, body, 
      { headers });
  }


saveToken(token: string) {
  localStorage.setItem('token', token);
  // ОБЯЗАТЕЛЬНО: обновляем данные в потоке сразу после сохранения
  const user = this.decodeToken(token);
  this.userSubject.next(user); 
}

logout() {
    localStorage.removeItem('token');
    this.userSubject.next(null);
  }
  
}

