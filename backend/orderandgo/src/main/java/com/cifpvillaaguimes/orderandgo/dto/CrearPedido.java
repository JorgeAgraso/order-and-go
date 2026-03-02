package com.cifpvillaaguimes.orderandgo.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CrearPedidoDTO {
    
    @NotEmpty(message = "Debe incluir al menos un producto")
    private List<DetallePedidoDTO> productos;
    
    @NotNull(message = "La hora de recogida es obligatoria")
    private LocalTime horaRecogida;
    
    private String observaciones;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetallePedidoDTO {
        @NotNull(message = "El ID del producto es obligatorio")
        private Long productoId;
        
        @NotNull(message = "La cantidad es obligatoria")
        private Integer cantidad;
    }
}