import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';

@Component({
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
  ],
  selector: 'app-employee-add',
  styleUrl: './employee-add.component.scss',
  templateUrl: './employee-add.component.html',
})
export class EmployeeAddComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastService = inject(ToastService);
  employeeService = inject(EmployeeService);

  today = new Date();
  isEditMode = signal(false);
  private editingUsername: string | null = null;

  employeeForm = this.fb.group({
    username: ['', [Validators.required]],
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    birthDate: [null as Date | null, [Validators.required]],
    basicSalary: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/)],
    ],
    status: ['', [Validators.required]],
    group: ['', [Validators.required]],
    description: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const username = this.route.snapshot.paramMap.get('username');
    if (!username) {
      return;
    }

    const existing = this.employeeService.getByUsername(username);
    if (!existing) {
      this.toastService.show(`Employee ${username} not found.`, 'danger');
      this.router.navigate(['/employees']);
      return;
    }

    this.isEditMode.set(true);
    this.editingUsername = existing.username;
    this.employeeForm.patchValue({
      username: existing.username,
      firstName: existing.firstName,
      lastName: existing.lastName,
      email: existing.email,
      birthDate: new Date(existing.birthDate),
      basicSalary: existing.basicSalary,
      status: existing.status,
      group: existing.group,
      description: this.toDatetimeLocal(existing.description),
    });
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.toastService.show('Please complete all required fields correctly.', 'danger');
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const username = (raw.username ?? '').trim();

    if (this.employeeService.usernameExists(username, this.editingUsername ?? undefined)) {
      this.employeeForm.controls.username.setErrors({ duplicate: true });
      this.toastService.show(`Username ${username} is already taken.`, 'danger');
      return;
    }

    const employee: Employee = {
      username,
      firstName: (raw.firstName ?? '').trim(),
      lastName: (raw.lastName ?? '').trim(),
      email: (raw.email ?? '').trim(),
      birthDate: new Date(raw.birthDate as Date),
      basicSalary: Number(raw.basicSalary),
      status: raw.status ?? '',
      group: raw.group ?? '',
      description: new Date(raw.description ?? ''),
    };

    if (this.isEditMode() && this.editingUsername) {
      this.employeeService.updateEmployee(this.editingUsername, employee);
      this.toastService.show(`Updated employee ${employee.username}.`, 'warning');
    } else {
      this.employeeService.addEmployee(employee);
      this.toastService.show(`Added employee ${employee.username}.`, 'success');
    }

    this.router.navigate(['/employees']);
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }

  private toDatetimeLocal(value: Date): string {
    const date = new Date(value);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
}
