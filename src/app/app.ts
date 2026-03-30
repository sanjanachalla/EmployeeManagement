import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './core/layout/sidebar/sidebar';
import { Navbar } from './core/layout/navbar/navbar';
import { ToastComponent } from './core/layout/toast/toast';
import { EmployeeModalComponent } from './core/layout/employee-modal/employee-modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Sidebar, Navbar, ToastComponent, EmployeeModalComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {}
