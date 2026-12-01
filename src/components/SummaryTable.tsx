import { formatSummary, type OrderSummary } from '../domain/summary'

interface SummaryTableProps {
  summary: OrderSummary
  couponCode: string | null
}

export function SummaryTable({ summary, couponCode }: SummaryTableProps) {
  const formatted = formatSummary(summary)
  return (
    <dl className="summary">
      <div>
        <dt>Subtotal</dt>
        <dd>{formatted.subtotal}</dd>
      </div>
      {summary.promotionDiscount > 0 && (
        <div className="discount">
          <dt>Leve 3, pague 2</dt>
          <dd>{formatted.promotionDiscount}</dd>
        </div>
      )}
      {couponCode && (
        <div className="discount">
          <dt>Cupom {couponCode}</dt>
          <dd>{formatted.couponDiscount}</dd>
        </div>
      )}
      <div>
        <dt>Frete</dt>
        <dd>{formatted.shipping}</dd>
      </div>
      <div className="total">
        <dt>Total</dt>
        <dd>{formatted.total}</dd>
      </div>
    </dl>
  )
}
