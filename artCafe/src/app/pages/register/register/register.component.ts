import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { CommonModule } from '@angular/common';
import { FormsModule,} from '@angular/forms';
import { AuthuserService } from '../../../services/auth/authuser.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent  implements OnInit {

  datatoken:any
  messageError:any
  admin:any
  constructor(
    private authService:AuthuserService,
    private route:Router) { }

  ngOnInit(): void {
  }


  register(f: any): void {
    const data = f.value;
  
    // Apelăm serviciul de login
    this.authService.registerService(data).subscribe({
      next: (response) => {
        this.datatoken = response;  // Presupunem că răspunsul conține token-ul
        this.admin = response;
        // Salvăm token-ul în localStorage
        this.authService.saveToken(this.datatoken.token);
  
       
        this.route.navigate(['/']);
      },
      error: (err: HttpErrorResponse) => {
        this.messageError = err.error?.error || 'A apărut o eroare la login';
        console.error('Eroare login: ', this.messageError);
      }
    });
  }
  

  

}
