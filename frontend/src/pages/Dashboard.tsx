import { useEffect, useState } from "react";
import api from "../services/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Users, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";
import PivotDashboard from "../components/dashboard/PivotDashboard";
import { ErrorBoundary } from "../components/ErrorBoundary";
import Chatbot from "./Chatbot";

interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  ordersByStatus: { name: string; value: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
}

const COLORS = [
  "#10b981",
  "#059669",
  "#34d399",
  "#047857",
  "#8b5cf6",
  "#6366f1",
];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => setStats(res.data))
      .catch(console.error);
  }, []);

  if (!stats)
    return <div className='p-10 text-center'>Loading dashboard...</div>;

  return (
    <div className='space-y-8'>
      <div>
        <h2 className='text-2xl font-bold text-gray-900'>
          Classic Models Analysis
        </h2>
        <p className='text-gray-500 mt-1'>
          Thống kê chi tiết kinh doanh và doanh thu.
        </p>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <StatCard
          icon={<Users className='text-emerald-600' />}
          label='Khách hàng'
          value={stats.totalCustomers.toLocaleString()}
          color='bg-emerald-50'
        />
        <StatCard
          icon={<ShoppingCart className='text-blue-600' />}
          label='Đơn hàng'
          value={stats.totalOrders.toLocaleString()}
          color='bg-blue-50'
        />
        <StatCard
          icon={<DollarSign className='text-amber-600' />}
          label='Doanh thu'
          value={`$${stats.totalRevenue.toLocaleString()}`}
          color='bg-amber-50'
        />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
        {/* Doanh thu theo thời gian */}
        <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100'>
          <h3 className='text-lg font-bold mb-6 flex items-center gap-2'>
            <TrendingUp size={20} /> Xu hướng doanh thu
          </h3>
          <ResponsiveContainer width='100%' height={300}>
            <LineChart data={stats.monthlyRevenue}>
              <CartesianGrid
                strokeDasharray='3 3'
                vertical={false}
                stroke='#f1f5f9'
              />

              {/* Đảm bảo dataKey="month" khớp hoàn toàn với Backend */}
              <XAxis
                dataKey='month'
                stroke='#64748b'
                fontSize={12}
                tickLine={false}
                axisLine={false}
                dy={10}
              />

              <YAxis
                stroke='#64748b'
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value.toLocaleString()}`} // Thêm ký hiệu tiền tệ
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                }}
                formatter={(value: any) => [
                  `$${Number(value).toLocaleString()}`,
                  "Doanh thu",
                ]}
              />

              <Line
                type='monotone'
                dataKey='revenue' // Đảm bảo dataKey="revenue" khớp hoàn toàn
                stroke='#10b981'
                strokeWidth={4}
                dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 8 }}
                animationDuration={1500} // Thêm hiệu ứng chạy mượt mà
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Trạng thái đơn hàng */}
        <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100'>
          <h3 className='text-lg font-bold mb-6'>Trạng thái đơn hàng</h3>
          <ResponsiveContainer width='100%' height={300}>
            <PieChart>
              <Pie
                data={stats.ordersByStatus}
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey='value'>
                {stats.ordersByStatus.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pivot Table */}
      <div className='bg-white p-6 rounded-2xl shadow-sm border border-gray-100'>
        <h3 className='text-lg font-bold mb-6'>
          Phân tích đa chiều (Pivot Table)
        </h3>
        <ErrorBoundary>
          <PivotDashboard />
        </ErrorBoundary>
      </div>
      <Chatbot />
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  return (
    <div
      className={`p-6 rounded-2xl ${color} flex items-center gap-4 border border-white/50 shadow-sm`}>
      <div className='p-3 bg-white rounded-xl shadow-sm'>{icon}</div>
      <div>
        <p className='text-sm text-gray-500 font-medium'>{label}</p>
        <p className='text-2xl font-bold text-gray-900'>{value}</p>
      </div>
    </div>
  );
}
