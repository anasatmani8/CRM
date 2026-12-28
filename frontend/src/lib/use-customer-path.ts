import { useLocation } from 'react-router';

// Opening or closing a customer keeps ?view=board, so the view behind the
// drawer stays the same.
export function useCustomerPath() {
  const { search } = useLocation();
  return (id: number | null) =>
    (id === null ? '/' : `/customers/${id}`) + search;
}
