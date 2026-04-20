import { useEffect, useState } from "react";
import api from "../../services/api";
import { Users, MoreHorizontal, Plus } from "lucide-react";

interface Customer {
  customerNumber: number;
  customerName: string;
  contactLastName: string;
  contactFirstName: string;
  phone: string;
  city: string;
  country?: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await api.get("/customers");
        // SỬA Ở ĐÂY: lấy .data thay vì response.data
        setCustomers(response.data.data || []);
      } catch (error) {
        console.error("Error fetching customers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contactFirstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      customer.city.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div>
      <div className='mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold text-gray-900 flex items-center gap-2'>
            <Users className='text-blue-600' size={26} />
            Customers Management
          </h2>
          <p className='text-gray-500 mt-1 text-sm'>
            View, search, and manage all customers
          </p>
        </div>
        <div className='flex gap-3 items-center'>
          <input
            type='text'
            placeholder='Search by name, city...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-64 px-4 py-2.5 border border-gray-200 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all'
          />
          <button className='bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center gap-2 w-fit whitespace-nowrap'>
            <Plus size={18} />
            New Customer
          </button>
        </div>
      </div>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden'>
        {loading ?
          <div className='text-center py-20'>
            <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4'></div>
            <p className='text-gray-500'>Loading customers data...</p>
          </div>
        : <div className='overflow-x-auto'>
            <table className='w-full text-left border-collapse whitespace-nowrap'>
              <thead>
                <tr className='bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider'>
                  <th className='px-6 py-4 w-24'>ID</th>
                  <th className='px-6 py-4'>Company Name</th>
                  <th className='px-6 py-4'>Contact Person</th>
                  <th className='px-6 py-4'>Phone</th>
                  <th className='px-6 py-4'>Location</th>
                  <th className='px-6 py-4 text-right'>Actions</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100 text-sm'>
                {filteredCustomers.map((c) => (
                  <tr
                    key={c.customerNumber}
                    className='hover:bg-slate-50/50 transition-colors group cursor-pointer'>
                    <td className='px-6 py-4 text-slate-500 font-medium'>
                      #{c.customerNumber}
                    </td>
                    <td className='px-6 py-4 font-bold text-slate-800'>
                      {c.customerName}
                    </td>
                    <td className='px-6 py-4 text-slate-600'>
                      {c.contactFirstName} {c.contactLastName}
                    </td>
                    <td className='px-6 py-4 text-slate-600'>{c.phone}</td>
                    <td className='px-6 py-4 text-slate-600'>
                      <span className='bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold border border-blue-100'>
                        {c.city}
                      </span>
                    </td>
                    <td className='px-6 py-4 text-right'>
                      <button className='text-slate-400 hover:text-blue-600 transition-colors p-2 hover:bg-blue-50 rounded-lg'>
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {customers.length === 0 && (
              <div className='text-center py-16 text-gray-500'>
                <Users size={48} className='mx-auto text-gray-300 mb-3' />
                <p className='text-lg font-medium text-gray-900'>
                  No Customers Found
                </p>
                <p className='text-sm mt-1'>
                  There are no customers matching your criteria.
                </p>
              </div>
            )}
          </div>
        }
      </div>
    </div>
  );
}
