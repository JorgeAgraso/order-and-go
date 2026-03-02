package com.cifpvillaaguimes.orderandgo.controller;

import com.cifpvillaaguimes.orderandgo.dto.CrearPedidoDTO;
import com.cifpvillaaguimes.orderandgo.dto.PedidoDTO;
import com.cifpvillaaguimes.orderandgo.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @PostMapping
    public ResponseEntity<PedidoDTO> crearPedido(
            @RequestHeader("User-Id") Long usuarioId,
            @Valid @RequestBody CrearPedidoDTO pedidoDTO) {
        try {
            PedidoDTO pedido = pedidoService.crearPedido(usuarioId, pedidoDTO);
            return ResponseEntity.ok(pedido);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/mis-pedidos")
    public ResponseEntity<List<PedidoDTO>> getMisPedidos(@RequestHeader("User-Id") Long usuarioId) {
        try {
            List<PedidoDTO> pedidos = pedidoService.getMisPedidos(usuarioId);
            return ResponseEntity.ok(pedidos);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<PedidoDTO> getPedidoById(
            @PathVariable Long id,
            @RequestHeader("User-Id") Long usuarioId) {
        try {
            PedidoDTO pedido = pedidoService.getPedidoById(id, usuarioId);
            return ResponseEntity.ok(pedido);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<PedidoDTO> cancelarPedido(
            @PathVariable Long id,
            @RequestHeader("User-Id") Long usuarioId) {
        try {
            PedidoDTO pedido = pedidoService.cancelarPedido(id, usuarioId);
            return ResponseEntity.ok(pedido);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/historial")
    public ResponseEntity<List<PedidoDTO>> getHistorial(
            @RequestHeader("User-Id") Long usuarioId,
            @RequestParam(required = false) String estado) {
        try {
            List<PedidoDTO> pedidos = pedidoService.getMisPedidos(usuarioId);
            return ResponseEntity.ok(pedidos);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}