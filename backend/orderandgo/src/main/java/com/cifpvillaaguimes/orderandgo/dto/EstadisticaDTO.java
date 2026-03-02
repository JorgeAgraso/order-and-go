package com.cifpvillaaguimes.orderandgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EstadisticasDTO {
    
    private Long totalPedidos;
    private Long pedidosPendientes;
    private Long pedidosEnPreparacion;
    private Long pedidosListos;
    private Long pedidosEntregados;
    private BigDecimal ingresosTotal;
}