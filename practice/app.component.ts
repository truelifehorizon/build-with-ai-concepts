import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MsalService } from '@azure/msal-angular';
import { AccountInfo } from '@azure/msal-browser';
import { environment } from './environment';

@Component({
  selector: 'app-root', standalone: true, imports: [RouterLink, RouterOutlet],
  template: `
    <header>
      @if (account()) {
        <span>{{ account()!.username }}</span>
        <a routerLink="/books/new">Add book</a>
        <button (click)="logout()">Sign out</button>
      } @else {
        <button (click)="login()">Sign in</button>
      }
    </header>
    <router-outlet />`,
})
export class AppComponent implements OnInit {
  private msal = inject(MsalService);
  account = signal<AccountInfo | null>(null);

  ngOnInit(): void {
    this.msal.handleRedirectObservable().subscribe(result => {
      if (result?.account) this.msal.instance.setActiveAccount(result.account);
      this.refreshAccount();
    });
  }
  login(): void { // redirect default; loginPopup keeps the page loaded
    this.msal.loginRedirect({ scopes: [environment.apiScope] }).subscribe();
  }
  logout(): void {
    this.msal.logoutRedirect({ postLogoutRedirectUri: environment.redirectUri }).subscribe();
  }
  private refreshAccount(): void {
    this.account.set(
      this.msal.instance.getActiveAccount()
      ?? this.msal.instance.getAllAccounts()[0]
      ?? null);
  }
}
