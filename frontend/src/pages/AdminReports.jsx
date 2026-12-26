
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import api from "../services/api";
import "./AdminReports.css";

function AdminReports() {
  const navigate = useNavigate();

  const [reports, setReports] = useState({
    books: [],
    borrows: [],
    fines: [],
    customers: [],
    reservations: []
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const extractArray = (data, key) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.results)) return data.results;

    return [];
  };

  useEffect(() => {
    const fetchReports = async () => {
      const endpoints = [
        { name: "books", url: "/books" },
        { name: "borrows", url: "/borrows" },
        { name: "fines", url: "/fines" },
        { name: "customers", url: "/customers" },
        { name: "reservations", url: "/reservations" }
      ];

      const results = await Promise.allSettled(
        endpoints.map(item => api.get(item.url))
      );

      const newReports = {};
      const failedReports = [];

      endpoints.forEach((item, index) => {
        const result = results[index];

        if (result.status === "fulfilled") {
          newReports[item.name] = extractArray(
            result.value.data,
            item.name
          );
        } else {
          newReports[item.name] = [];
          failedReports.push(item.name);
          console.error(
            `Failed to load ${item.name}:`,
            result.reason
          );
        }
      });

      setReports(newReports);

      if (failedReports.length > 0) {
        setMessage(
          `Unable to load: ${failedReports.join(", ")}.`
        );
      }

      setLoading(false);
    };

    fetchReports();
  }, []);

  const reportConfig = {
    books: {
      title: "Book Inventory Report",
      columns: [
        "Title", "Author", "Category", "ISBN",
        "Price", "Total Copies", "Available Copies"
      ],
      rows: reports.books.map(book => [
        book.title || "",
        book.author || "",
        book.category || "",
        book.isbn || "",
        book.price ?? "",
        book.totalCopies ?? "",
        book.availableCopies ?? ""
      ])
    },

    borrows: {
      title: "Borrowing Records Report",
      columns: [
        "Customer", "Username", "Book",
        "Borrow Date", "Due Date", "Return Date", "Status"
      ],
      rows: reports.borrows.map(borrow => [
        borrow.customer?.name || "",
        borrow.customer?.username || "",
        borrow.book?.title || "",
        borrow.borrowDate
          ? new Date(borrow.borrowDate).toLocaleDateString()
          : "",
        borrow.dueDate
          ? new Date(borrow.dueDate).toLocaleDateString()
          : "",
        borrow.returnDate
          ? new Date(borrow.returnDate).toLocaleDateString()
          : "",
        borrow.status || ""
      ])
    },

    fines: {
      title: "Fine Report",
      columns: [
        "Customer", "Username", "Book",
        "Fine Amount", "Payment Status"
      ],
      rows: reports.fines.map(fine => [
        fine.customer?.name || "",
        fine.customer?.username || "",
        fine.book?.title || "",
        fine.fineAmount ?? 0,
        fine.finePaid ? "Paid" : "Pending"
      ])
    },

    customers: {
      title: "Customer Report",
      columns: ["Name", "Username", "Role"],
      rows: reports.customers.map(customer => [
        customer.name || "",
        customer.username || "",
        customer.role || "customer"
      ])
    },

    reservations: {
      title: "Reservation Report",
      columns: [
        "Customer", "Username", "Book",
        "Author", "Category", "Reservation Date", "Status"
      ],
      rows: reports.reservations.map(reservation => [
        reservation.customer?.name || "",
        reservation.customer?.username || "",
        reservation.book?.title || "",
        reservation.book?.author || "",
        reservation.book?.category || "",
        reservation.reservationDate
          ? new Date(reservation.reservationDate).toLocaleDateString()
          : "",
        reservation.status || ""
      ])
    }
  };

  const downloadPDF = (key) => {
    const report = reportConfig[key];

    const doc = new jsPDF({
      orientation: "landscape"
    });

    doc.setFontSize(18);
    doc.text(`BOOKNEST - ${report.title}`, 14, 18);

    doc.setFontSize(10);
    doc.text(
      `Generated on: ${new Date().toLocaleDateString()}`,
      14,
      26
    );

    autoTable(doc, {
      head: [report.columns],
      body: report.rows,
      startY: 32,
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [40, 65, 100]
      }
    });

    doc.save(`BOOKNEST_${key}_report.pdf`);
  };

  const downloadExcel = (key) => {
    const report = reportConfig[key];

    const worksheet = XLSX.utils.aoa_to_sheet([
      report.columns,
      ...report.rows
    ]);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Report"
    );

    XLSX.writeFile(
      workbook,
      `BOOKNEST_${key}_report.xlsx`
    );
  };

  return (
    <div className="admin-reports">

      <header className="reports-header">
        <h2>📚 BOOKNEST ADMIN</h2>

        <button onClick={() => navigate("/admin-dashboard")}>
          ← Back to Dashboard
        </button>
      </header>

      <main className="reports-content">

        <h1>📊 Reports & Downloads</h1>

        <p>
          Generate and download your library reports in PDF or Excel format.
        </p>

        {message && (
          <p className="reports-message">{message}</p>
        )}

        {loading ? (
          <p>Loading report data...</p>
        ) : (
          <section className="reports-grid">

            {Object.entries(reportConfig).map(([key, report]) => (
              <div className="report-card" key={key}>

                <h2>{report.title}</h2>

                <p>
                  Total Records: {report.rows.length}
                </p>

                <div className="report-actions">

                  <button
                    onClick={() => downloadPDF(key)}
                    disabled={report.rows.length === 0}
                  >
                    📄 Download PDF
                  </button>

                  <button
                    onClick={() => downloadExcel(key)}
                    disabled={report.rows.length === 0}
                  >
                    📊 Download Excel
                  </button>

                </div>

              </div>
            ))}

          </section>
        )}

      </main>
    </div>
  );
}

export default AdminReports;
