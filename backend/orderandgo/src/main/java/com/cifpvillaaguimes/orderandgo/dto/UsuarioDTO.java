package com.cifpvillaaguimes.orderandgo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioDTO {
    
    private Long id;
    private String nombre;
    private String apellidos;
    private String email;
    private String rol;
    private String telefono;
    private Boolean activo;
    private LocalDateTime fechaRegistro;
    private String nombreCompleto;
}