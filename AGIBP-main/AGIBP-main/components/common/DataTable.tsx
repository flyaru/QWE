import React, { useState, useMemo } from 'react';
import { Download, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader } from 'lucide-react';
import { useI18n } from '../../context/I18nContext';

interface Column {
  accessor: string;
  Header: string;
  isNumeric?: boolean;
  Cell?: ({ value }: { value: any }) => React.ReactElement;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  isLoading?: boolean;
}

const DataTable: React.FC<DataTableProps> = ({ columns, data, isLoading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { dir } = useI18n();

  const filteredData = useMemo(() => {
    return data.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredData.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredData, currentPage, rowsPerPage]);

  const exportToCsv = () => {
    const headers = columns.map(c => c.Header).join(',');
    const rows = data.map(row => columns.map(c => `"${row[c.accessor]}"`).join(',')).join('\n');
    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const renderCell = (row: any, column: Column) => {
    const value = row[column.accessor];
    if (column.Cell) {
        return <column.Cell value={value} />;
    }
    return value;
  };

  return (
    <div className="glassmorphic shadow-md rounded-lg overflow-hidden">
      <div className="p-4 flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 p-2 border border-gray-600 rounded-lg bg-slate-800/50 text-gray-200"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>
        <div className="flex items-center space-x-2">
            <button onClick={exportToCsv} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Download className="h-4 w-4" />
                <span>Export</span>
            </button>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                Create New
            </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-400">
          <thead className="text-xs text-gray-400 uppercase bg-white/5">
            <tr>
              {columns.map((col) => (
                <th key={col.accessor} scope="col" className={`px-6 py-3 ${col.isNumeric ? 'text-right' : (dir === 'rtl' ? 'text-right' : 'text-left')}`}>
                  {col.Header}
                </th>
              ))}
              <th scope="col" className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
                <tr><td colSpan={columns.length + 1} className="text-center p-8"><Loader className="h-8 w-8 animate-spin mx-auto"/></td></tr>
            ) : paginatedData.map((row, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-white/5">
                {columns.map((col) => (
                  <td key={col.accessor} className={`px-6 py-4 ${col.isNumeric ? 'text-right' : (dir === 'rtl' ? 'text-right' : 'text-left')} ${col.accessor === 'id' ? 'font-medium text-white' : ''}`}>
                    {renderCell(row, col)}
                  </td>
                ))}
                <td className="px-6 py-4">
                    <a href="#" className="font-medium text-blue-500 hover:underline">Edit</a>
                </td>
              </tr>
            ))}
             {!isLoading && paginatedData.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="text-center p-8">No data available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
       <div className="p-4 flex flex-col sm:flex-row justify-between items-center text-gray-400 border-t border-gray-700">
            <div className="text-sm mb-2 sm:mb-0">
                Page {currentPage} of {totalPages} ({filteredData.length} results)
            </div>
            <div className="flex items-center space-x-1">
                <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-2 rounded-md disabled:opacity-50 hover:bg-white/10"> <ChevronsLeft className="h-4 w-4" /> </button>
                <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} className="p-2 rounded-md disabled:opacity-50 hover:bg-white/10"> <ChevronLeft className="h-4 w-4" /> </button>
                <span className="px-3"> {currentPage} </span>
                <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages} className="p-2 rounded-md disabled:opacity-50 hover:bg-white/10"> <ChevronRight className="h-4 w-4" /> </button>
                <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-2 rounded-md disabled:opacity-50 hover:bg-white/10"> <ChevronsRight className="h-4 w-4" /> </button>
            </div>
        </div>
    </div>
  );
};

export default DataTable;