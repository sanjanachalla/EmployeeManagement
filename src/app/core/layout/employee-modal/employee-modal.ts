import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Employee } from '../../../services/employee';
import { ToastService } from '../../../services/toast';

@Component({
  selector: 'app-employee-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-modal.html',
  styleUrls: ['./employee-modal.css'],
})
export class EmployeeModalComponent {
  private formBuilder = inject(FormBuilder);
  private employeeService = inject(Employee);
  private toastService = inject(ToastService);

  showModal = signal(false);
  isEditMode = signal(false);
  isSubmitting = signal(false);

  employeeForm!: FormGroup;
  editingEmployeeId: string | null = null;

  departments = ['CSE', 'HR', 'Finance', 'Operations', 'Sales', 'Marketing'];
  roles = ['Employee', 'Manager', 'Lead', 'Senior Developer', 'Junior Developer', 'HR Manager', 'Finance Manager'];

  constructor() {
    this.createForm();
  }

  private createForm() {
    this.employeeForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      department: ['', Validators.required],
    });
  }

  openModal(employee?: any) {
    this.createForm();
    
    if (employee) {
      this.isEditMode.set(true);
      this.editingEmployeeId = employee.id;
      this.employeeForm.patchValue(employee);
    } else {
      this.isEditMode.set(false);
      this.editingEmployeeId = null;
    }
    
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.createForm();
  }

  onSubmit() {
    if (this.employeeForm.invalid) {
      this.toastService.error('Please fill in all required fields correctly');
      return;
    }

    this.isSubmitting.set(true);

    if (this.isEditMode()) {
      this.employeeService.updateEmployee(this.editingEmployeeId!, this.employeeForm.value).subscribe({
        next: () => {
          this.toastService.success('Employee updated successfully');
          this.closeModal();
          this.isSubmitting.set(false);
          // Emit event to refresh list
          window.dispatchEvent(new CustomEvent('employeeUpdated'));
        },
        error: () => {
          this.toastService.error('Failed to update employee');
          this.isSubmitting.set(false);
        }
      });
    } else {
      this.employeeService.createEmployee(this.employeeForm.value).subscribe({
        next: () => {
          this.toastService.success('Employee added successfully');
          this.closeModal();
          this.isSubmitting.set(false);
          window.dispatchEvent(new CustomEvent('employeeAdded'));
        },
        error: () => {
          this.toastService.error('Failed to add employee');
          this.isSubmitting.set(false);
        }
      });
    }
  }

  getInputError(fieldName: string): string {
    const control = this.employeeForm.get(fieldName);
    
    if (!control || !control.errors || !control.touched) return '';
    
    if (control.hasError('required')) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    if (control.hasError('email')) {
      return 'Please enter a valid email address';
    }
    if (control.hasError('minlength')) {
      return `${fieldName} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }
    
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.employeeForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
