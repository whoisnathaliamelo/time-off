"use client"

type PaginationProps = {
    totalPaginas: number;
    pagina: number;
    onMudarPagina: (novaPagina: number) => void;
}

export function Pagination({pagina, totalPaginas, onMudarPagina}: PaginationProps){
    if (totalPaginas <= 1) return null;
    return (
        <div className="pagination">
                <button
                className="pagination-btn"
                onClick={() => onMudarPagina(pagina - 1)}
                disabled={pagina === 1}
                >
                ← Anterior
                </button>
                <span className="pagination-info">
                    Página {pagina} de {totalPaginas}
                </span>
                <button
                    className="pagination-btn"
                    onClick={() => onMudarPagina(pagina + 1)}
                    disabled={pagina === totalPaginas}
                >
                    Próxima →
                </button>
            </div>)
            
        }