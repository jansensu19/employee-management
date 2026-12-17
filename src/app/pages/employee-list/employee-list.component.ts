import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { Employee } from '../../models/employee.model';
import { RupiahPipe } from '../../pipes/rupiah.pipe';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    RupiahPipe,
  ],
  selector: 'app-employee-list',
  styleUrl: './employee-list.component.scss',
  templateUrl: './employee-list.component.html',
})
export class EmployeeListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  employeeService = inject(EmployeeService);

  pageSizeOptions = [5, 10, 25, 50, 100];
  sortOptions: { label: string; value: keyof Employee }[] = [
    { label: 'Username', value: 'username' },
    { label: 'Name', value: 'firstName' },
    { label: 'Email', value: 'email' },
    { label: 'Group', value: 'group' },
    { label: 'Status', value: 'status' },
    { label: 'Basic Salary', value: 'basicSalary' },
  ];
  pagedEmployees: Employee[] = [];
  totalItems = 0;
  totalPages = 1;
  currentPage = 1;
  rangeStart = 0;
  rangeEnd = 0;
  hasActiveFilter = false;

  searchForm = this.fb.nonNullable.group({
    keyword: [''],
    group: [''],
  });

  ngOnInit(): void {
    const savedFilter = this.employeeService.searchFilter();
    this.searchForm.setValue(
      { keyword: savedFilter.keyword, group: savedFilter.group },
      { emitEvent: false },
    );

    this.searchForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const { keyword, group } = this.searchForm.getRawValue();
      this.employeeService.searchFilter.set({ keyword, group });
      this.employeeService.currentPage.set(1);
      this.updateList();
    });

    this.updateList();
  }

  updateList(): void {
    const { keyword, group } = this.employeeService.searchFilter();
    const normalizedKeyword = keyword.trim().toLowerCase();
    this.hasActiveFilter = Boolean(normalizedKeyword || group);

    const filtered = this.employeeService.employees().filter((emp) => {
      const matchKeyword =
        !normalizedKeyword ||
        emp.username.toLowerCase().includes(normalizedKeyword) ||
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(normalizedKeyword) ||
        emp.email.toLowerCase().includes(normalizedKeyword);

      const matchGroup = !group || emp.group === group;

      return matchKeyword && matchGroup;
    });

    const field = this.employeeService.sortField();
    const dir = this.employeeService.sortDir();
    const multiplier = dir === 'asc' ? 1 : -1;

    const sorted = [...filtered].sort((a, b) => {
      const valA = a[field];
      const valB = b[field];

      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * multiplier;
      }

      if (valA instanceof Date && valB instanceof Date) {
        return (valA.getTime() - valB.getTime()) * multiplier;
      }

      return String(valA).localeCompare(String(valB)) * multiplier;
    });

    const pageSize = this.employeeService.pageSize();
    this.totalItems = sorted.length;
    this.totalPages = Math.max(1, Math.ceil(this.totalItems / pageSize));
    this.currentPage = Math.min(this.employeeService.currentPage(), this.totalPages);
    this.employeeService.currentPage.set(this.currentPage);

    const start = (this.currentPage - 1) * pageSize;
    this.pagedEmployees = sorted.slice(start, start + pageSize);
    this.rangeStart = this.totalItems === 0 ? 0 : start + 1;
    this.rangeEnd = Math.min(this.currentPage * pageSize, this.totalItems);
  }

  clearFilters(): void {
    this.searchForm.setValue({ keyword: '', group: '' });
  }

  toggleSort(field: keyof Employee): void {
    if (this.employeeService.sortField() === field) {
      this.employeeService.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.employeeService.sortField.set(field);
      this.employeeService.sortDir.set('asc');
    }
    this.employeeService.currentPage.set(1);
    this.updateList();
  }

  sortSymbol(field: keyof Employee): string {
    if (this.employeeService.sortField() !== field) return '';
    return this.employeeService.sortDir() === 'asc' ? '▲' : '▼';
  }

  onSortFieldChange(field: keyof Employee): void {
    this.employeeService.sortField.set(field);
    this.employeeService.currentPage.set(1);
    this.updateList();
  }

  toggleSortDirection(): void {
    this.employeeService.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    this.employeeService.currentPage.set(1);
    this.updateList();
  }

  onPageSizeChange(size: number): void {
    this.employeeService.pageSize.set(size);
    this.employeeService.currentPage.set(1);
    this.updateList();
  }

  goToPage(page: number): void {
    const bounded = Math.min(Math.max(1, page), this.totalPages);
    this.employeeService.currentPage.set(bounded);
    this.updateList();
  }

  viewDetail(emp: Employee): void {
    this.router.navigate(['/employees', emp.username]);
  }

  editEmployee(event: Event, emp: Employee): void {
    event.stopPropagation();
    this.router.navigate(['/employees/edit', emp.username]);
  }

  deleteEmployee(event: Event, emp: Employee): void {
    event.stopPropagation();
    this.employeeService.deleteEmployee(emp.username);
    this.updateList();
    this.toastService.show(`Deleted employee ${emp.username}.`, 'danger');
  }

  statusClass(status: string): string {
    if (status === 'Active') return 'status-badge status-active';
    if (status === 'On Leave') return 'status-badge status-leave';
    return 'status-badge status-inactive';
  }

  logout(): void {
    this.authService.logout();
    this.toastService.show('Signed out.', 'success');
    this.router.navigate(['/login']);
  }
}
