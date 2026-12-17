import { Injectable, signal } from '@angular/core';
import { Employee, SearchFilter } from '../models/employee.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  groups = [
    'Engineering',
    'Design',
    'Product',
    'Marketing',
    'Finance',
    'HR',
    'Operations',
    'Sales',
    'Legal',
    'Support',
  ];
  statuses = ['Active', 'Inactive', 'On Leave'];

  private firstNames = [
    'Andi',
    'Budi',
    'Citra',
    'Dewi',
    'Eko',
    'Fajar',
    'Gita',
    'Hendra',
    'Indah',
    'Joko',
  ];
  private lastNames = [
    'Pratama',
    'Santoso',
    'Wijaya',
    'Kusuma',
    'Saputra',
    'Lestari',
    'Hidayat',
    'Nugroho',
    'Setiawan',
    'Permata',
  ];

  private _employees = signal<Employee[]>(this.generateDummyData(100));
  employees = this._employees.asReadonly();

  searchFilter = signal<SearchFilter>({ keyword: '', group: '' });
  pageSize = signal<number>(10);
  currentPage = signal<number>(1);
  sortField = signal<keyof Employee>('username');
  sortDir = signal<'asc' | 'desc'>('asc');

  private generateDummyData(count: number): Employee[] {
    return Array.from({ length: count }, (_, i) => {
      const idx = i + 1;
      const firstName = this.firstNames[i % this.firstNames.length];
      const lastName = this.lastNames[Math.floor(i / this.firstNames.length) % this.lastNames.length];
      return {
        username: `emp${String(idx).padStart(3, '0')}`,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${idx}@company.com`,
        birthDate: new Date(1985 + (i % 15), i % 12, (i % 28) + 1),
        basicSalary: 5_000_000 + (i % 20) * 750_000 + (i % 4) * 250.5,
        status: this.statuses[i % this.statuses.length],
        group: this.groups[i % this.groups.length],
        description: new Date(2024, i % 12, (i % 28) + 1, 9 + (i % 8), (i % 4) * 15),
      };
    });
  }

  getByUsername(username: string): Employee | undefined {
    return this._employees().find((e) => e.username === username);
  }

  usernameExists(username: string, excludeUsername?: string): boolean {
    const normalized = username.trim().toLowerCase();
    return this._employees().some(
      (e) =>
        e.username.toLowerCase() === normalized &&
        (!excludeUsername || e.username.toLowerCase() !== excludeUsername.toLowerCase()),
    );
  }

  addEmployee(emp: Employee): void {
    this._employees.update((list) => [emp, ...list]);
  }

  updateEmployee(originalUsername: string, updated: Employee): void {
    this._employees.update((list) =>
      list.map((e) => (e.username === originalUsername ? updated : e)),
    );
  }

  deleteEmployee(username: string): void {
    this._employees.update((list) => list.filter((e) => e.username !== username));
  }
}
