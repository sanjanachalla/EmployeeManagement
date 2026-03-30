import { CommonModule } from '@angular/common';
import { Component, inject, signal, ViewChild, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Employee } from '../../services/employee';
import { ToastService } from '../../services/toast';
import { EmployeeModalComponent } from '../../core/layout/employee-modal/employee-modal';
import { ToastComponent } from '../../core/layout/toast/toast';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, EmployeeModalComponent, ToastComponent],
  templateUrl: './employee-list.html',
  styleUrls: ['./employee-list.css'],
})
export class EmployeeList implements OnInit {
  @ViewChild(EmployeeModalComponent) modal!: EmployeeModalComponent;

  private empService = inject(Employee);
  private toastService = inject(ToastService);

  // Data
  allEmployees = signal<any[]>([]);
  filteredEmployees = signal<any[]>([]);

  // Filter states
  searchTerm = signal('');
  selectedDepartment = signal('');
  selectedRole = signal('');
  sortOrder = signal<'asc' | 'desc'>('asc');

  // UI states
  isLoading = signal(false);
  departments = signal<string[]>([]);
  roles = signal<string[]>([]);

  ngOnInit() {
    this.loadEmployees();
    this.setupEventListeners();
  }

  private setupEventListeners() {
    window.addEventListener('employeeAdded', () => this.loadEmployees());
    window.addEventListener('employeeUpdated', () => this.loadEmployees());
  }

  loadEmployees() {
    this.isLoading.set(true);
    this.empService.getEmployees().subscribe({
      next: (data) => {
        this.allEmployees.set(data);
        this.extractFilterOptions(data);
        this.applyFilters();
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load employees');
        this.isLoading.set(false);
      }
    });
  }

  private extractFilterOptions(employees: any[]) {
    const uniqueDepts = [...new Set(employees.map(e => e.department))].filter(Boolean).sort();
    const uniqueRoles = [...new Set(employees.map(e => e.role))].filter(Boolean).sort();
    
    this.departments.set(uniqueDepts as string[]);
    this.roles.set(uniqueRoles as string[]);
  }

  applyFilters() {
    let filtered = [...this.allEmployees()];

    // Search by name
    if (this.searchTerm()) {
      const search = this.searchTerm().toLowerCase();
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(search) || 
        e.email.toLowerCase().includes(search)
      );
    }

    // Filter by department
    if (this.selectedDepartment()) {
      filtered = filtered.filter(e => e.department === this.selectedDepartment());
    }

    // Filter by role
    if (this.selectedRole()) {
      filtered = filtered.filter(e => e.role === this.selectedRole());
    }

    // Sort
    filtered.sort((a, b) => {
      const comparison = a.name.localeCompare(b.name);
      return this.sortOrder() === 'asc' ? comparison : -comparison;
    });

    this.filteredEmployees.set(filtered);
  }

  onSearchChange() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  toggleSort() {
    this.sortOrder.update(order => order === 'asc' ? 'desc' : 'asc');
    this.applyFilters();
  }

  resetFilters() {
    this.searchTerm.set('');
    this.selectedDepartment.set('');
    this.selectedRole.set('');
    this.sortOrder.set('asc');
    this.applyFilters();
    this.toastService.info('Filters reset');
  }

  openAddEmployeeModal() {
    this.modal.openModal();
  }

  editEmployee(employee: any) {
    this.modal.openModal(employee);
  }

  deleteEmployee(employee: any) {
    if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
      this.empService.deleteEmployee(employee.id).subscribe({
        next: () => {
          this.toastService.success('Employee deleted successfully');
          this.loadEmployees();
        },
        error: () => {
          this.toastService.error('Failed to delete employee');
        }
      });
    }
  }

  get resultsCount(): number {
    return this.filteredEmployees().length;
  }

  get totalCount(): number {
    return this.allEmployees().length;
  }
}
