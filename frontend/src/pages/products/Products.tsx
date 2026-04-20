import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Box, Search, Filter, Plus, AlertCircle } from 'lucide-react';

interface Product {
  productCode: string;
  productName: string;
  productLine: string;
  productScale: string;
  productVendor: string;
  quantityInStock: number;
  buyPrice: string;
  MSRP: string;
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productLines, setProductLines] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLine, setSelectedLine] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch product lines cho dropdown
  useEffect(() => {
    api.get('/product-lines').then(res => {
      setProductLines(['All', ...res.data]);
    }).catch(console.error);
  }, []);

  // Fetch san pham theo query dong
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          page: page.toString(),
          limit: '15'
        });
        if (search) query.append('search', search);
        if (selectedLine !== 'All') query.append('productLine', selectedLine);

        const response = await api.get(`/products?${query.toString()}`);
        setProducts(response.data.data);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error('Lỗi khi tải sản phẩm:', error);
      } finally {
        setLoading(false);
      }
    };

    // Debounce timer để giảm tần suất gọi API liên tục lúc gõ tìm kiếm
    const timeoutId = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeoutId);
  }, [search, selectedLine, page]);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Box className="text-indigo-600" size={28} />
            Products Inventory
          </h2>
          <p className="text-slate-500 mt-1 text-sm">Advanced inventory management, dynamic search & filtering.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 w-fit">
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Advanced Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 relative z-10">
        <div className="flex-1 relative group">
          <Search className="absolute left-3.5 top-2.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by code, product name, or vendor..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm bg-slate-50 transition-all font-medium placeholder:text-slate-400"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="w-full md:w-64 relative group">
          <Filter className="absolute left-3.5 top-2.5 text-slate-400 group-focus-within:text-purple-500 z-10 transition-colors" size={18} />
          <select 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm bg-slate-50 appearance-none font-semibold text-slate-700 cursor-pointer"
            value={selectedLine}
            onChange={(e) => { setSelectedLine(e.target.value); setPage(1); }}
          >
            {productLines.map(line => (
              <option key={line} value={line}>{line}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="text-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Fetching inventory data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-4 w-24">Code</th>
                  <th className="px-6 py-4">Product Info</th>
                  <th className="px-6 py-4 text-center">Category</th>
                  <th className="px-6 py-4 text-right">In Stock</th>
                  <th className="px-6 py-4 text-right">Buy Price</th>
                  <th className="px-6 py-4 text-right">MSRP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {products.length > 0 ? products.map((p) => {
                  // Hiệu ứng cảnh báo cho hàng tồn kho thấp
                  const isLowStock = p.quantityInStock < 500;
                  const isOutStock = p.quantityInStock === 0;

                  return (
                    <tr key={p.productCode} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 text-slate-500 font-bold font-mono text-xs">{p.productCode}</td>
                      <td className="px-6 py-4">
                         <div className="font-bold text-slate-800">{p.productName}</div>
                         <div className="text-xs text-slate-500 mt-0.5">{p.productVendor} ({p.productScale})</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-[11px] font-bold border border-purple-100 uppercase">
                          {p.productLine}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           {isOutStock ? (
                             <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 border border-red-200">
                               <AlertCircle size={12}/> Out
                             </span>
                           ) : isLowStock ? (
                             <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 border border-orange-200 animate-pulse">
                               <AlertCircle size={12}/> {p.quantityInStock}
                             </span>
                           ) : (
                             <span className="font-semibold text-emerald-600">{p.quantityInStock.toLocaleString()}</span>
                           )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-600">
                        ${Number(p.buyPrice).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-slate-800">
                        ${Number(p.MSRP).toLocaleString()}
                      </td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-slate-500">
                      <Box size={48} className="mx-auto text-slate-300 mb-3" />
                      <p className="text-lg font-bold text-slate-900">No Products Found</p>
                      <p className="text-sm mt-1">Try adjusting the search or filter criteria.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination Console */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-sm">
           <span className="text-slate-500 font-medium">Page <strong className="text-slate-900">{page}</strong> of <strong className="text-slate-900">{totalPages || 1}</strong></span>
           <div className="flex gap-2">
             <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className="px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-slate-600 transition-colors shadow-sm"
             >
               Previous
             </button>
             <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
                className="px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-slate-600 transition-colors shadow-sm"
             >
               Next
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}