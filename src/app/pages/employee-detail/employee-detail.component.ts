import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router } from '@angular/router';
import { Employee } from '../../models/employee.model';
import { RupiahPipe } from '../../pipes/rupiah.pipe';
import { EmployeeService } from '../../services/employee.service';

@Component({
  imports: [DatePipe, MatButtonModule, RupiahPipe],
  selector: 'app-employee-detail',
  styleUrl: './employee-detail.component.scss',
  templateUrl: './employee-detail.component.html',
})
export class EmployeeDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private employeeService = inject(EmployeeService);

  employee = signal<Employee | undefined>(undefined);

  ngOnInit(): void {
    const username = this.route.snapshot.paramMap.get('username');
    if (username) {
      this.employee.set(this.employeeService.getByUsername(username));
    }
  }

  statusClass(status: string): string {
    if (status === 'Active') return 'status-badge status-active';
    if (status === 'On Leave') return 'status-badge status-leave';
    return 'status-badge status-inactive';
  }

  goBack(): void {
    this.router.navigate(['/employees']);
  }
}
