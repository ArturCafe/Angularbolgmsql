
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthuserService } from '../../../services/auth/authuser.service';
import { SideboardService } from '../../../services/sideboard/sideboard.service';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-layout',
  imports: [
    CommonModule, FormsModule, RouterLink,
     NgbDropdownModule, FooterComponent, RouterOutlet,
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']  // corect: style**s**Urls
})
export class LayoutComponent implements OnInit {

  public user: any = null;
  public isAdmin: boolean = false;


  constructor(
    public sidebarService: SideboardService,
    public authServ: AuthuserService,
    private router: Router
  ) {}

 ngOnInit() {
  this.authServ.user$.subscribe(user => {
    this.user = user;

    if (user) {
      this.isAdmin = user.role === 'admin';
      // УДАЛИ редирект на '/', чтобы можно было ходить по другим страницам
    } else {
      // Редирект на логин только если мы НЕ на странице регистрации прямо сейчас
      if (this.router.url !== '/register') {
        this.router.navigate(['/login']);

      }
    }
  });
}

  toggleSidebar() {
    this.sidebarService.toggleSidebar();
  }
handleLogout() {
    this.authServ.logout();   // folosim metoda din service
    this.router.navigate(['/login']);
  }
  
}
