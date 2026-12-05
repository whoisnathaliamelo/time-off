"use client" 

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AusenciasPorMes } from "@/types/dashboard"

type AusenciasChartProps = {
    ausencias: AusenciasPorMes[];
}

export function AusenciasChart ({ausencias}: AusenciasChartProps) {
    return (
                <div className="card chart-card">
                  <h2 className="card-title">Ausências por Mês</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={ausencias} barSize={20}>
                      <XAxis
                        dataKey="mes"
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                        contentStyle={{
                          borderRadius: "8px",
                          border: "1px solid var(--border)",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                          fontSize: "0.8rem",
                          backgroundColor: "var(--bg-card)",
                          color: "var(--text-primary)",
                        }}
                        labelStyle={{
                          color: "var(--text-secondary)",
                        }}
                      />
        
                      <Bar dataKey="ausencias" fill="#1a56db" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
        
    )
}