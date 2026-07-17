import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Expense } from '../models/travel-request.model';
import { environment } from '../../../environments/environment';
import { normalizeExpenseArray } from '../utils/expense.utils';

type ExpensePayload = Partial<Omit<Expense, 'type'>> & {
  type?: Expense['type'] | string;
};
type ExpenseCreatePayload = ExpensePayload | FormData;

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private apiUrl = `${environment.apiBaseUrl}/Expense`;
  private addExpenseUrl = `${this.apiUrl}/add`;
  //private expenseUrl = `${environment.apiBaseUrl}/Expense`;

  constructor(private http: HttpClient) {}

  // createExpense(data: ExpenseCreatePayload): Observable<any> {
  //   const formData = data instanceof FormData ? data : this.toFormData(data);

  //   return this.http.post(this.addExpenseUrl, formData).pipe(
  //     catchError(firstError => this.http.post(this.apiUrl, data).pipe(
  //       catchError(() => this.http.post(this.expenseUrl, data).pipe(
  //         catchError(() => throwError(() => firstError))
  //       ))
  //     ))
  //   );
  // }

  createExpense(data: ExpenseCreatePayload): Observable<any> {
    const formData = data instanceof FormData ? data : this.toFormData(data);

    return this.http.post(this.addExpenseUrl, formData);
  }

  updateExpense(id: number, data: ExpenseCreatePayload): Observable<any> {
    const formData = data instanceof FormData ? data : this.toFormData(data);

    return this.http.put(`${this.apiUrl}/${id}`, data).pipe(
      catchError((firstError) =>
        this.http.put(`${this.apiUrl}/update/${id}`, data).pipe(
          catchError(() =>
            this.http.put(`${this.apiUrl}/${id}`, formData).pipe(
              catchError(() =>
                this.http.put(`${this.apiUrl}/update/${id}`, formData).pipe(
                  catchError(() => throwError(() => firstError))
                )
              )
            )
          )
        )
      )
    );
  }

  deleteExpense(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError((firstError) =>
        this.http.delete(`${this.apiUrl}/delete/${id}`).pipe(
          catchError(() => throwError(() => firstError))
        )
      )
    );
  }

  getAllExpenses(): Observable<Expense[]> {
    return this.http
      .get<any>(this.apiUrl)
      .pipe(map((response) => normalizeExpenseArray(response)));
  }

  getExpensesByRequestId(requestId: number): Observable<Expense[]> {
    return this.http
      .get<any>(`${this.apiUrl}/request/${requestId}`)
      .pipe(map((response) => normalizeExpenseArray(response)));
  }

  private toFormData(data: ExpensePayload): FormData {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      formData.append(key, String(value));
    });

    return formData;
  }
}
