export function useProductListItemModel({ product, stockSummary, onClick, className = '' }) {
  const summary = stockSummary || { totalStock: 0, branchCount: 0 };
  return { product, onClick, className, summary };
}
