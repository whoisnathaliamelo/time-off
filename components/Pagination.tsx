"use client"

type PaginationProps = {
    totalPages: number;
    page: number;
    onPageChange: (newPage: number) => void;
}

export function Pagination({page, totalPages, onPageChange}: PaginationProps){
    if (totalPages <= 1) return null;
    return (
        <div className="pagination">
                <button
                className="pagination-btn"
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                >
                ← Anterior
                </button>
                <span className="pagination-info">
                    Página {page} de {totalPages}
                </span>
                <button
                    className="pagination-btn"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page === totalPages}
                >
                    Próxima →
                </button>
            </div>)
            
        }