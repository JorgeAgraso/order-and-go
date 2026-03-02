package com.cifpvillaaguimes.orderandgo.service;

import com.cifpvillaaguimes.orderandgo.dto.*;
import com.cifpvillaaguimes.orderandgo.model.Usuario;
import com.cifpvillaaguimes.orderandgo.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public LoginResponseDTO login(LoginDTO loginDTO) {
        Usuario usuario = usuarioRepository.findByEmail(loginDTO.getEmail())
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!passwordEncoder.matches(loginDTO.getPassword(), usuario.getPasswordHash())) {
            throw new RuntimeException("Contraseña incorrecta");
        }

        String token = generarToken(usuario);

        UsuarioDTO usuarioDTO = convertToDTO(usuario);

        return LoginResponseDTO.builder()
            .token(token)
            .usuario(usuarioDTO)
            .build();
    }

    public UsuarioDTO register(RegistroDTO registroDTO) {
        if (usuarioRepository.existsByEmail(registroDTO.getEmail())) {
            throw new RuntimeException("El email ya está registrado");
        }

        Usuario usuario = Usuario.builder()
            .nombre(registroDTO.getNombre())
            .apellidos(registroDTO.getApellidos())
            .email(registroDTO.getEmail())
            .passwordHash(passwordEncoder.encode(registroDTO.getPassword()))
            .rol(Usuario.Rol.valueOf(registroDTO.getRol()))
            .telefono(registroDTO.getTelefono())
            .activo(true)
            .build();

        usuario = usuarioRepository.save(usuario);

        return convertToDTO(usuario);
    }

    public LoginResponseDTO refreshToken(String oldToken) {
        // TODO: Validar el token JWT actual y generar uno nuevo
        // Por ahora, simplemente devolvemos un nuevo token simulado
        
        // En una implementación real con JWT:
        // 1. Extraer el userId del token
        // 2. Validar que el token no haya expirado
        // 3. Generar un nuevo token
        
        // Simulación temporal:
        throw new RuntimeException("RefreshToken requiere implementación completa de JWT");
    }

    public UsuarioDTO getCurrentUser(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        return convertToDTO(usuario);
    }

    private String generarToken(Usuario usuario) {
        // TODO: Generar JWT real con librería io.jsonwebtoken
        // Por ahora retornamos un token simulado
        return "JWT_TOKEN_SIMULADO_USER_" + usuario.getId();
    }

    private UsuarioDTO convertToDTO(Usuario usuario) {
        return UsuarioDTO.builder()
            .id(usuario.getId())
            .nombre(usuario.getNombre())
            .apellidos(usuario.getApellidos())
            .email(usuario.getEmail())
            .rol(usuario.getRol().name())
            .telefono(usuario.getTelefono())
            .activo(usuario.getActivo())
            .fechaRegistro(usuario.getFechaRegistro())
            .nombreCompleto(usuario.getNombreCompleto())
            .build();
    }
}