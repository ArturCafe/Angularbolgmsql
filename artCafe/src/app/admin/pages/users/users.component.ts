import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.prod';
import { AdminSideboardComponent } from "../../components/layout/admin-sideboard/admin-sideboard.component";
import { CommonModule } from '@angular/common';
import { AuthuserService } from '../../../services/auth/authuser.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
  imports: [AdminSideboardComponent, CommonModule]
})
export class UsersComponent implements OnInit {
  users: any []= [] ;
  userId: string = '';
 api = "http://localhost:8080/api";
  successMessage: any;
errorMessage: any;
isLoading: boolean = true;


 constructor(
    private http: HttpClient, 
    private authService: AuthuserService 
  ) {}
  

  ngOnInit(): void {
    this.getAllUsers();
  }

getAllUsers(): void {
  this.isLoading = true;
  this.authService.getUsers().subscribe({
    next: (data) => {
      this.users = data.users || data; // гибкая проверка структуры
      this.isLoading = false;
    },
    error: (err) => {
      console.error(err);
      this.isLoading = false;
    }
  });
}

handleDelete(user: any): void {
 // if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) return;
 const userId = user.id
  this.isLoading = true;
  this.authService.deleteUser(userId).subscribe({ // Передаем ID сюда
    next: () => {
      // Фильтруем локальный массив, чтобы пользователь исчез из списка без перезагрузки
      this.users = this.users.filter(u => u.id !== userId);
      this.isLoading = false;
      alert('Пользователь успешно удален');
    },
    error: (err) => {
      console.error('Ошибка удаления:', err);
      this.isLoading = false;
      alert('Не удалось удалить пользователя');
    }
  });
}


  
  
}
