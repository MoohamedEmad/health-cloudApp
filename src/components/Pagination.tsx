"use client";

type PaginationProps = {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  currentPage,
  totalItems,
  pageSize = 5,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (totalItems <= pageSize) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        marginTop: "16px",
        paddingTop: "12px",
        borderTop: "1px solid #e5e7eb",
      }}
    >
      <span style={{ fontSize: "14px", color: "#4b5563" }}>
        عرض {startItem} إلى {endItem} من أصل {totalItems}
      </span>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            backgroundColor: currentPage <= 1 ? "#f3f4f6" : "#ffffff",
            cursor: currentPage <= 1 ? "not-allowed" : "pointer",
          }}
        >
          السابق
        </button>

        <span style={{ fontSize: "14px", fontWeight: "bold" }}>
          صفحة {currentPage} من {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            backgroundColor: currentPage >= totalPages ? "#f3f4f6" : "#ffffff",
            cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
          }}
        >
          التالي
        </button>
      </div>
    </div>
  );
}