import { useEffect, useState } from "react";
import PivotTableUIModule from "react-pivottable/PivotTableUI";
import TableRenderers from "react-pivottable/TableRenderers"; // QUAN TRỌNG: Để hiển thị bảng
import "react-pivottable/pivottable.css";
import api from "../../services/api";
import { Box, Table as TableIcon, Loader2 } from "lucide-react";

const PivotTableUI = PivotTableUIModule.default || PivotTableUIModule;

export default function PivotDashboard() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Khởi tạo state với các giá trị mặc định để tránh bị rỗng khi render lần đầu
  const [pivotState, setPivotState] = useState<any>({
    rows: ["Category"],
    cols: ["Year", "Status"],
    vals: ["Total"],
    aggregatorName: "Sum",
    rendererName: "Table",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("/dashboard/pivot-data");
        // Kiểm tra dữ liệu từ backend
        if (response.data && Array.isArray(response.data)) {
          setData(response.data);
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Pivot:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className='flex flex-col items-center justify-center p-10 min-h-[400px] text-emerald-600'>
        <Loader2 className='animate-spin mb-4' size={40} />
        <span className='font-medium'>
          Đang trích xuất dữ liệu phân tích...
        </span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center p-10 min-h-[400px] text-slate-400'>
        <Box size={48} className='mb-3 opacity-20' />
        <p className='font-medium'>Không tìm thấy dữ liệu để lập báo cáo.</p>
      </div>
    );
  }

  return (
    /* Lớp bọc giao diện bên ngoài */
    <div className='bg-white rounded-3xl shadow-xl border border-emerald-100 overflow-hidden relative z-10'>
      <div className='bg-emerald-600 p-5 flex items-center justify-between'>
        <div className='flex items-center gap-3 text-white'>
          <TableIcon size={24} />
          <h3 className='text-xl font-bold italic tracking-tight'>
            Classic Models Pivot Engine
          </h3>
        </div>
        <div className='text-emerald-100 text-[10px] font-black uppercase tracking-[0.2em] bg-emerald-700/50 px-3 py-1 rounded-full'>
          Live Analysis
        </div>
      </div>

      <div className='p-6 bg-slate-50/50 overflow-auto'>
        {/* Thêm CSS nội bộ để sửa lỗi hiển thị của thư viện */}
        <style>{`
            .pvtUi { width: 100% !important; border-collapse: collapse; font-family: inherit; }
            .pvtAttr { 
                background-color: #f0fdf4 !important; 
                border: 1px solid #10b981 !important; 
                color: #065f46 !important;
                border-radius: 6px !important;
                padding: 3px 10px !important;
                font-weight: 600 !important;
            }
            .pvtVals, .pvtAxisContainer { background: white !important; border: 1px solid #e2e8f0 !important; }
            .pvtTable { width: 100%; border: 1px solid #e2e8f0; }
            .pvtResult { overflow-x: auto; }
            /* Đảm bảo menu lọc có thể cuộn được */
            .pvtCheckContainer { max-height: 250px !important; overflow-y: auto !important; }
          `}</style>

        <div className='pivot-wrapper'>
          <PivotTableUI
            data={data}
            onChange={(s: any) => setPivotState(s)}
            renderers={TableRenderers} // Cần thiết để component nhận diện cách vẽ bảng
            {...pivotState} // Truyền toàn bộ state hiện tại để nhận thao tác lọc
          />
        </div>
      </div>

      <div className='bg-white px-6 py-3 border-t border-slate-100 flex items-center gap-2'>
        <div className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse'></div>
        <span className='text-slate-400 text-[11px] font-medium uppercase'>
          Mẹo: Kéo thả các ô màu xanh vào vùng trục Dòng hoặc Cột để lọc dữ
          liệu.
        </span>
      </div>
    </div>
  );
}
