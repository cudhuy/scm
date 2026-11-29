import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  Order,
  OrderStatus,
  OrderStatusDisplayConfig,
} from "@/types/customer-order";
import { format } from "date-fns";
import {
  CheckCircle,
  Clock,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

interface OrderItemProfileProps {
  order: Order;
}

const OrderItemProfile = ({ order }: OrderItemProfileProps) => {
  const router = useRouter();

  const statusInfo = OrderStatusDisplayConfig[order?.status as OrderStatus] || {
    label: "Unknown",
    color: "gray",
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.Pending:
        return <Clock className="h-3 w-3" />;
      case OrderStatus.Processing:
        return <RefreshCw className="h-3 w-3" />;
      case OrderStatus.Completed:
        return <CheckCircle className="h-3 w-3" />;
      case OrderStatus.Canceled:
        return <XCircle className="h-3 w-3" />;
      case OrderStatus.Shipping:
        return <Truck className="h-3 w-3" />;
      default:
        return <Package className="h-3 w-3" />;
    }
  };

  return (
    <div className="bg-[#EFEBE9] rounded-xl p-4 hover:bg-[#E5DED5] transition-colors">
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-[#5D4037]">#{order.orderCode}</h3>
            <Badge
              className={`bg-${statusInfo.color}-500/10 text-${statusInfo.color}-500 border-${statusInfo.color}-500/20 hover:bg-transparent flex flex-row items-center gap-1`}
            >
              {getStatusIcon(order.status)}
              <span className="capitalize">{statusInfo.label}</span>
            </Badge>
          </div>
          <p className="text-xs text-[#8D6E63]">
            {order.orderType} - {format(order.createdAt, "dd/MM/yyyy")}
          </p>
        </div>
        <p className="font-semibold text-[#5D4037]">
          {formatCurrency(order.totalAmount)}
        </p>
      </div>

      <div className="flex justify-end mt-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-[#8D6E63] hover:text-[#5D4037] hover:bg-[#D7CCC8]/50"
          onClick={() => router.push(`/order/${order.orderId}`)}
        >
          Xem chi tiết
        </Button>
      </div>
    </div>
  );
};

export default OrderItemProfile;
