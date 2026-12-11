"use client"

type PaginationProps = {
    totalPaginas: number;
    page: number;
    onMudarPagina: (novaPage: number) => void;
}

export function Pagination({page, totalPages, onMudarPage}: PaginationProps){
    if (totalPages <= 1) return null;
    return (
        <div className="pagination">
                <button
                className="pagination-btn"
                onClick={() => onMudarPage(page - 1)}
                disabled={page === 1}
                >
                ← Anterior
                </button>
                <span className="pagination-info">
                    Página {page} de {totalPages}
                </span>
                <button
                    className="pagination-btn"
                    onClick={() => onMudarPagina(page + 1)}
                    disabled={page === totalPages}
                >
                    Próxima →
                </button>
            </div>)
            
        }