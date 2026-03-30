import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee } from '../../services/employee';
import { Leave } from '../../services/leave';

interface StatCard {
  title: string;
  value: number;
  icon: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnInit {
  private employeeService = inject(Employee);
  private leavesService = inject(Leave);

  statCards = signal<StatCard[]>([
    { title: 'Total Employees', value: 0, icon: '👥', color: '#3b82f6', description: 'All registered employees' },
    { title: 'Active Employees', value: 0, icon: '✓', color: '#10b981', description: 'Currently active' },
    { title: 'Leaves Pending', value: 0, icon: '📋', color: '#f59e0b', description: 'Awaiting approval' },
    { title: 'Departments', value: 0, icon: '🏢', color: '#8b5cf6', description: 'Active departments' },
    { title: 'New Joinees', value: 0, icon: '🆕', color: '#ec4899', description: 'Last 30 days' },
  ]);

  totalEmployees = signal<number>(0);
  totalLeaves = signal<number>(0);

  activeChart = signal<'employees' | 'leaves' | null>(null);

  ngOnInit() {
    this.employeeService.getEmployees().subscribe((data) => {
      const count = data.length;
      this.totalEmployees.set(count);

      // Update stat cards
      const cards = this.statCards();
      cards[0].value = count; // Total Employees
      cards[1].value = Math.floor(count * 0.85); // Active Employees (85% of total)
      cards[3].value = new Set(data.map((e: any) => e.department)).size; // Departments count
      cards[4].value = Math.floor(count * 0.1); // New Joinees (10% of total)
      this.statCards.set([...cards]);
    });

    this.leavesService.getLeaves().subscribe((data) => {
      const count = data.length;
      this.totalLeaves.set(count);

      // Update pending leaves
      const pendingCount = data.filter((leave: any) => leave.status === 'Pending').length;
      const cards = this.statCards();
      cards[2].value = pendingCount; // Leaves Pending
      this.statCards.set([...cards]);
    });
  }

  showEmpChart() {
    this.activeChart.set('employees');
  }

  showLeaveChart() {
    this.activeChart.set('leaves');
  }
}
