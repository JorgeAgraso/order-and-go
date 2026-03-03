package com.cifpvillaaguimes.orderandgo.controller;

import com.cifpvillaaguimes.orderandgo.dto.CambiarEstadoPedidoDTO;
import com.cifpvillaaguimes.orderandgo.dto.DashboardDTO;
import com.cifpvillaaguimes.orderandgo.dto.EstadisticasDTO;
import com.cifpvillaaguimes.orderandgo.dto.PedidoDTO;
import com.cifpvillaaguimes.orderandgo.dto.ProductoDTO;
import com.cifpvillaaguimes.orderandgo.service.CafeteriaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cafeteria")
@CrossOrigin(origins = "*")
public class CafeteriaController {

    @Autowired
    private CafeteriaService cafeteriaService;

    @GetMapping("/pedidos/pendientes")
    public ResponseEntity<List<PedidoDTO>> getPedidosPendientes() {
        List<PedidoDTO> pedidos = cafeteriaService.getPedidosPendientes();
        return ResponseEntity.ok(pedidos);
    }

    @GetMapping("/pedidos/listos")
    public ResponseEntity<List<PedidoDTO>> getPedidosListos() {
        List<PedidoDTO> pedidos = cafeteriaService.getPedidosListos();
        return ResponseEntity.ok(pedidos);
    }

    @GetMapping("/pedidos/hoy")
    public ResponseEntity<List<PedidoDTO>> getPedidosHoy() {
        List<PedidoDTO> pedidos = cafeteriaService.getPedidosHoy();
        return ResponseEntity.ok(pedidos);
    }

    @PutMapping("/pedidos/{id}/estado")
    public ResponseEntity<PedidoDTO> cambiarEstadoPedido(
            @PathVariable Long id,
            @Valid @RequestBody CambiarEstadoPedidoDTO estadoDTO) {
        try {
            PedidoDTO pedido = cafeteriaService.cambiarEstadoPedido(id, estadoDTO.getEstado());
            return ResponseEntity.ok(pedido);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/estadisticas/hoy")
    public ResponseEntity<EstadisticasDTO> getEstadisticasHoy() {
        EstadisticasDTO estadisticas = cafeteriaService.getEstadisticasHoy();
        return ResponseEntity.ok(estadisticas);
    }

    @GetMapping("/productos/stock-bajo")
    public ResponseEntity<List<ProductoDTO>> getProductosStockBajo() {
        List<ProductoDTO> productos = cafeteriaService.getProductosStockBajo();
        return ResponseEntity.ok(productos);
    }

    @GetMapping("/productos/agotados")
    public ResponseEntity<List<ProductoDTO>> getProductosAgotados() {
        List<ProductoDTO> productos = cafeteriaService.getProductosAgotados();
        return ResponseEntity.ok(productos);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardDTO> getDashboard() {
        DashboardDTO dashboard = cafeteriaService.getDashboard();
        return ResponseEntity.ok(dashboard);
    }
}