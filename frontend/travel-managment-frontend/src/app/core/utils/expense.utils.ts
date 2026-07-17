import { environment } from '../../../environments/environment';
import { Expense } from '../models/travel-request.model';

export function normalizeExpenseArray(response: unknown): Expense[] {
  const arrayValue = toExpenseArray(response);
  return arrayValue.map(normalizeExpense);
}

export function normalizeExpense(expense: any): Expense {
  const rawBillUrl =
    expense?.billUrl ||
    expense?.BillUrl ||
    expense?.invoiceUrl ||
    expense?.InvoiceUrl ||
    expense?.receiptUrl ||
    expense?.ReceiptUrl ||
    expense?.proofUrl ||
    expense?.ProofUrl;
    

  const apiRoot = environment.apiBaseUrl.replace(/\/api\/?$/, '');
  const billPath = expense?.billPath || expense?.BillPath;
  const billUrl = billPath ? `${apiRoot}${billPath}` : rawBillUrl;

  return {
    id: expense?.id || expense?.Id,
    travelRequestId: expense?.travelRequestId || expense?.TravelRequestId,
    type: expense?.type || expense?.Type,
    amount: Number(expense?.amount || expense?.Amount || 0),
    date: expense?.date || expense?.Date,
    notes: expense?.notes || expense?.Notes,
    billUrl,
    billName:
      expense?.billName ||
      expense?.BillName ||
      expense?.invoiceName ||
      expense?.InvoiceName ||
      expense?.receiptName ||
      expense?.ReceiptName ||
      expense?.fileName ||
      expense?.FileName ||
      (billUrl ? 'bill' : undefined)
  };
}

export function sumExpenses(expenses: Expense[] = []): number {
  return expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
}

function toExpenseArray(response: any): any[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.$values)) return response.$values;
  if (Array.isArray(response?.data)) return response.data;

  const nestedArray = Object.values(response || {}).find(Array.isArray);
  return Array.isArray(nestedArray) ? nestedArray : [];
}
