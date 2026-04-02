import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportData {
  sheetName: string;
  data: any[];
  headers?: string[];
}

/**
 * Export data to Excel file
 * @param data - Array of objects or array of ExportData for multiple sheets
 * @param filename - Name of the file (without extension)
 */
export const exportToExcel = (
  data: any[] | ExportData[],
  filename: string = 'export',
) => {
  try {
    const workbook = XLSX.utils.book_new();

    // Check if data is multiple sheets
    if (Array.isArray(data) && data.length > 0 && 'sheetName' in data[0]) {
      // Multiple sheets
      (data as ExportData[]).forEach((sheet) => {
        const worksheet = XLSX.utils.json_to_sheet(sheet.data);
        XLSX.utils.book_append_sheet(workbook, worksheet, sheet.sheetName);
      });
    } else {
      // Single sheet
      const worksheet = XLSX.utils.json_to_sheet(data as any[]);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    }

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    // Save file
    saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    throw new Error('Failed to export to Excel');
  }
};

/**
 * Export data to CSV file
 * @param data - Array of objects
 * @param filename - Name of the file (without extension)
 */
export const exportToCSV = (data: any[], filename: string = 'export') => {
  try {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });

    saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    throw new Error('Failed to export to CSV');
  }
};

/**
 * Export data to PDF file
 * @param data - Array of objects or array of ExportData for multiple tables
 * @param filename - Name of the file (without extension)
 * @param title - Title of the document
 */
export const exportToPDF = (
  data: any[] | ExportData[],
  filename: string = 'export',
  title: string = 'Báo Cáo',
) => {
  try {
    const doc = new jsPDF();
    let yPosition = 20;

    // Add title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 105, yPosition, { align: 'center' });
    yPosition += 10;

    // Add date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const currentDate = new Date().toLocaleDateString('vi-VN');
    doc.text(`Ngày xuất: ${currentDate}`, 105, yPosition, { align: 'center' });
    yPosition += 15;

    // Check if data is multiple tables
    if (Array.isArray(data) && data.length > 0 && 'sheetName' in data[0]) {
      // Multiple tables
      (data as ExportData[]).forEach((table, index) => {
        if (index > 0) {
          // Add page break for subsequent tables if needed
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
          } else {
            yPosition += 10;
          }
        }

        // Add table title
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(table.sheetName, 14, yPosition);
        yPosition += 5;

        // Generate table
        if (table.data.length > 0) {
          const headers = Object.keys(table.data[0]);
          const body = table.data.map((row) =>
            headers.map((header) => row[header]),
          );

          autoTable(doc, {
            head: [headers],
            body: body,
            startY: yPosition,
            theme: 'grid',
            headStyles: {
              fillColor: [37, 99, 235], // Blue color
              textColor: 255,
              fontStyle: 'bold',
              halign: 'center',
            },
            styles: {
              fontSize: 9,
              cellPadding: 3,
            },
            alternateRowStyles: {
              fillColor: [240, 249, 255], // Light blue
            },
          });

          // Update yPosition after table
          yPosition = (doc as any).lastAutoTable.finalY + 10;
        }
      });
    } else {
      // Single table
      const tableData = data as any[];
      if (tableData.length > 0) {
        const headers = Object.keys(tableData[0]);
        const body = tableData.map((row) =>
          headers.map((header) => row[header]),
        );

        autoTable(doc, {
          head: [headers],
          body: body,
          startY: yPosition,
          theme: 'grid',
          headStyles: {
            fillColor: [37, 99, 235],
            textColor: 255,
            fontStyle: 'bold',
            halign: 'center',
          },
          styles: {
            fontSize: 9,
            cellPadding: 3,
          },
          alternateRowStyles: {
            fillColor: [240, 249, 255],
          },
        });
      }
    }

    // Save PDF
    doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw new Error('Failed to export to PDF');
  }
};

/**
 * Format report data for export
 */
export const formatReportData = {
  stockByWarehouse: (data: any[]) => {
    return data.map((item) => ({
      'Tên Kho': item.warehouse?.name || 'N/A',
      'Địa Chỉ': item.warehouse?.address || 'N/A',
      'Tổng Sản Phẩm': item.totalProducts || 0,
      'Tổng Số Lượng': item.totalQuantity || 0,
    }));
  },

  stockByCategory: (data: any[]) => {
    return data.map((item) => ({
      'Danh Mục': item.category || item.name,
      'Số Lượng': item.quantity,
      'Số Sản Phẩm': item.products,
    }));
  },

  fastMovingProducts: (data: any[]) => {
    return data.map((item, index) => ({
      'Thứ Hạng': index + 1,
      'Tên Sản Phẩm': item.product?.name || 'N/A',
      SKU: item.product?.sku || 'N/A',
      'Thương Hiệu': item.product?.brand || 'N/A',
      'Danh Mục': item.product?.category || 'N/A',
      'Đã Bán': item.totalSold || 0,
    }));
  },

  slowMovingProducts: (data: any[]) => {
    return data.map((item, index) => ({
      'Thứ Hạng': index + 1,
      'Tên Sản Phẩm': item.product?.name || 'N/A',
      SKU: item.product?.sku || 'N/A',
      'Thương Hiệu': item.product?.brand || 'N/A',
      'Danh Mục': item.product?.category || 'N/A',
      'Tồn Kho': item.totalStock || 0,
      'Đã Bán': item.totalSold || 0,
    }));
  },

  // Báo cáo nhập-xuất-tồn
  inventoryMovement: (data: any) => {
    return (
      data.productDetails?.map((item: any) => ({
        'Tên Sản Phẩm': item.product?.name || 'N/A',
        SKU: item.product?.sku || 'N/A',
        'Tổng Nhập': item.totalInbound || 0,
        'Giá Trị Nhập': item.inboundValue?.toLocaleString('vi-VN') || '0',
        'Tổng Xuất': item.totalOutbound || 0,
        'Giá Trị Xuất': item.outboundValue?.toLocaleString('vi-VN') || '0',
        'Tồn Kho Hiện Tại': item.currentStock || 0,
      })) || []
    );
  },

  // Báo cáo tồn kho chi tiết
  detailedStock: (data: any) => {
    const result: any[] = [];
    data.byWarehouse?.forEach((warehouse: any) => {
      warehouse.items?.forEach((item: any) => {
        result.push({
          Kho: warehouse.warehouse?.name || 'N/A',
          'Tên Sản Phẩm': item.product?.name || 'N/A',
          SKU: item.product?.sku || 'N/A',
          'Danh Mục': item.product?.category || 'N/A',
          'Số Lượng': item.quantity || 0,
          'Ngưỡng Tối Thiểu': item.minThreshold || 0,
          'Ngưỡng Tối Đa': item.maxThreshold || 0,
          'Giá Trị': item.value?.toLocaleString('vi-VN') || '0',
        });
      });
    });
    return result;
  },

  // Xu hướng tồn kho
  stockTrend: (data: any) => {
    return (
      data.trends?.map((item: any) => ({
        Tháng: item.month || '',
        'Giá Trị Nhập': item.inboundAmount?.toLocaleString('vi-VN') || '0',
        'Số Lần Nhập': item.inboundCount || 0,
        'Giá Trị Xuất': item.outboundAmount?.toLocaleString('vi-VN') || '0',
        'Số Lần Xuất': item.outboundCount || 0,
        'Chênh Lệch': item.netChange?.toLocaleString('vi-VN') || '0',
      })) || []
    );
  },

  // Hàng bán chạy chi tiết
  fastMovingDetailed: (data: any[]) => {
    return data.map((item, index) => ({
      'Thứ Hạng': index + 1,
      'Tên Sản Phẩm': item.product?.name || 'N/A',
      SKU: item.product?.sku || 'N/A',
      'Danh Mục': item.product?.category || 'N/A',
      'Tổng Số Lượng Bán': item.totalQuantity || 0,
      'Doanh Thu': item.totalRevenue?.toLocaleString('vi-VN') || '0',
      'Số Giao Dịch': item.transactionCount || 0,
      'Trung Bình/Giao Dịch': item.avgQuantityPerTransaction?.toFixed(1) || '0',
    }));
  },

  // Hàng chậm luân chuyển chi tiết
  slowMovingDetailed: (data: any[]) => {
    return data.map((item, index) => ({
      'Thứ Hạng': index + 1,
      'Tên Sản Phẩm': item.product?.name || 'N/A',
      SKU: item.product?.sku || 'N/A',
      'Danh Mục': item.product?.category || 'N/A',
      'Thương Hiệu': item.product?.brand || 'N/A',
      'Tồn Kho': item.totalStock || 0,
      'Đã Bán': item.totalSold || 0,
      'Tỷ Lệ Luân Chuyển': (item.turnoverRate * 100)?.toFixed(2) + '%' || '0%',
      'Ngày Từ Lần Bán Cuối': item.daysSinceLastSale || 0,
      'Giá Trị Tồn': item.stockValue?.toLocaleString('vi-VN') || '0',
    }));
  },
};
