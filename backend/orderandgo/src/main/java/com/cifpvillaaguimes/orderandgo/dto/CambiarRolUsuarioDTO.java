package com.cifpvillaaguimes.orderandgo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CambiarRolUsuarioDTO {

    @NotBlank(message = "El rol es obligatorio")
    private String rol;
}
