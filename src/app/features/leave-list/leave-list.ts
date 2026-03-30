import { CommonModule } from '@angular/common';
import { Component, inject, signal, OnInit } from '@angular/core';
import { Leave } from '../../services/leave';

@Component({
  selector: 'app-leave-list',
  imports: [CommonModule],
  templateUrl: './leave-list.html',
  styleUrls: ['./leave-list.css'],
})
export class LeaveList implements OnInit {
  private leavesService = inject(Leave);
  leaves = signal<any[]>([]);

  ngOnInit() {
    this.loadLeaves();
  }

  loadLeaves() {
    this.leavesService.getLeaves().subscribe(data => {
      this.leaves.set(data);
    });
  }

  approveLeave(leave: any) {
    this.leavesService.updateLeave(leave.id, { ...leave, status: 'Approved' }).subscribe(() => {
      this.loadLeaves();
    });
  }

  rejectLeave(leave: any) {
    this.leavesService.updateLeave(leave.id, { ...leave, status: 'Rejected' }).subscribe(() => {
      this.loadLeaves();
    });
  }
}
