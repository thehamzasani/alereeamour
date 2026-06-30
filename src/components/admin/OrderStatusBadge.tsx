import { Badge } from '@/components/ui/badge'
import { getOrderStatusColor } from '@/lib/utils'

interface OrderStatusBadgeProps {
  status: string
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <Badge className={getOrderStatusColor(status)}>
      {status.replace(/_/g, ' ')}
    </Badge>
  )
}
