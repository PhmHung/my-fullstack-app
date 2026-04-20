import { useEffect, useState } from 'react';
import api from '../../services/api';
import { ShoppingCart, MoreHorizontal, Filter, Download } from 'lucide-react';
import clsx from 'clsx';

interface Order {
  orderNumber: number;
  orderDate: string;
  status: string;
  customers: {
    customerName: string;
  };
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'shipped':
      return 'bg-green-100 text-green-700 border-green-200';
    case 'resolved':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'cancelled':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'on hold':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'in process':
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'disputed':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders');
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = statusFilter === 'All' 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  const statuses = ['All', 'Shipped', 'In Process', 'Cancelled', 'Resolved', 'On Hold', 'Disputed'];

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="text-blue-600" size={26} />
            Orders Management
          </h2>
          <p className="text-gray-500 mt-1 text-sm">Track entirely your orders, shipments and status</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 pl-4 pr-10 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <Filter size={16} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading orders data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold w-24">Order ID</th>
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredOrders.map((o) => (
                  <tr key={o.orderNumber} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="p-4 text-blue-600 font-semibold cursor-pointer hover:underline">
                      #{o.orderNumber}
                    </td>
                    <td className="p-4 font-medium text-gray-900">{o.customers?.customerName || 'Unknown'}</td>
                    <td className="p-4 text-gray-600">
                      {new Date(o.orderDate).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className={clsx(
                        "px-2.5 py-1 rounded-full text-xs font-semibold border",
                        getStatusColor(o.status)
                      )}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button className="text-gray-400 hover:text-blue-600 transition-colors p-1">
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {orders.length === 0 && (
              <div className="text-center py-16 text-gray-500">
                <ShoppingCart size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-lg font-medium text-gray-900">No Orders Found</p>
                <p className="text-sm mt-1">There are no orders available.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
