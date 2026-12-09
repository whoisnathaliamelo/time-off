"use client"
import { useState, useRef, useEffect } from "react"
import { Funcionario } from "@/types/funcionario";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);
const dropdownRef = useRef<HTMLDivElement>(null);

type EquipeTableProps = {
    funcionarios: Funcionario[]
    onEditar: (func: Funcionario) => void
    onExcluir: (func: Funcionario) => void

}

  useEffect(() => {
    function handleClickFora(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuAbertoId(null);
      }
    }
    if (menuAbertoId !== null) {
      document.addEventListener("mousedown", handleClickFora);
    }
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, [menuAbertoId]);

  