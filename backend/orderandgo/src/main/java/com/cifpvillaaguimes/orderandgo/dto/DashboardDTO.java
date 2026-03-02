package com.cifpvillaaguimes.orderandgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardDTO {
    
    private Long pedidosPendientes;
    private Long pedidosEnPreparacion;
    private Long pedidosListos;
    private Long pedidosEntregados;
    private Long totalPedidosHoy;
    private BigDecimal ingresosHoy;
    private List<ProductoDTO> productosStockBajo;
    private List<ProductoDTO> productosAgotados;
    private List<PedidoDTO> ultimosPedidos;
}