import { environment } from '../../../environments/environment';

function resolveUrl(url: string): string {
  if (/^(?:[a-zA-Z][a-zA-Z\d+\-.]*:)/.test(url) || url.startsWith('data:')) {
    return url;
  }

  return url.startsWith('/')
    ? `${window.location.origin}${url}`
    : `${window.location.origin}/${url}`;
}

export async function openFileFromUrl(
  url: string | undefined
): Promise<void> {

  if (!url) return;

  window.open(url, '_blank');
}

export function downloadFileFromUrl(
  expenseId?: number
){
  if (!expenseId) return;

  const link = document.createElement('a');
  link.href = `${environment.apiBaseUrl}/Expense/download/${expenseId}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
