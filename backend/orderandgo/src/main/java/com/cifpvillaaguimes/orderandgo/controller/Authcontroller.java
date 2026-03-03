package com.cifpvillaaguimes.orderandgo.controller;

import com.cifpvillaaguimes.orderandgo.dto.LoginDTO;
import com.cifpvillaaguimes.orderandgo.dto.LoginResponseDTO;
import com.cifpvillaaguimes.orderandgo.dto.RegistroDTO;
import com.cifpvillaaguimes.orderandgo.dto.UsuarioDTO;
import com.cifpvillaaguimes.orderandgo.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginDTO loginDTO) {
        try {
            LoginResponseDTO response = authService.login(loginDTO);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/register")
    public ResponseEntity<UsuarioDTO> register(@Valid @RequestBody RegistroDTO registroDTO) {
        try {
            UsuarioDTO usuario = authService.register(registroDTO);
            return ResponseEntity.ok(usuario);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

   @PostMapping("/refresh")
    public ResponseEntity<LoginResponseDTO> refresh(@RequestHeader("Authorization") String token) {
        try {
            LoginResponseDTO response = authService.refreshToken(token);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioDTO> getCurrentUser(@RequestHeader("User-Id") Long usuarioId) {
        try {
            UsuarioDTO usuario = authService.getCurrentUser(usuarioId);
            return ResponseEntity.ok(usuario);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}