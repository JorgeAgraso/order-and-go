package com.cifpvillaaguimes.orderandgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PedidoDTO {
    
    private Long id;
    private UsuarioDTO usuario;
    private LocalDateTime fechaPedido;
    private LocalTime horaRecogida;
    private String estado;
    private BigDecimal total;
    private String observaciones;
    private List<DetallePedidoResponseDTO> detalles;
}