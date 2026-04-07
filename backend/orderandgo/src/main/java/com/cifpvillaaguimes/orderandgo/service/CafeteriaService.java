package com.cifpvillaaguimes.orderandgo.service;

import com.cifpvillaaguimes.orderandgo.dto.*;
import com.cifpvillaaguimes.orderandgo.model.Pedido;
import com.cifpvillaaguimes.orderandgo.model.Producto;
import com.cifpvillaaguimes.orderandgo.repository.PedidoRepository;
import com.cifpvillaaguimes.orderandgo.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CafeteriaService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private ProductoService productoService;

    public List<PedidoDTO> getPedidosPendientes() {
        return pedidoRepository.findByEstadoInOrderByFechaPedidoDesc(
            Arrays.asList(Pedido.EstadoPedido.PENDIENTE, Pedido.EstadoPedido.EN_PREPARACION, Pedido.EstadoPedido.LISTO)
            ).stream()
            .map(pedido -> pedidoService.convertToDTO(pedido))
            .collect(Collectors.toList());
    }

    public List<PedidoDTO> getPedidosListos() {
        return pedidoRepository.findPedidosListosDeHoy().stream()
            .map(pedido -> pedidoService.convertToDTO(pedido))
            .collect(Collectors.toList());
    }

    public List<PedidoDTO> getPedidosHoy() {
        return pedidoRepository.findPedidosDeHoy().stream()
            .map(pedido -> pedidoService.convertToDTO(pedido))
            .collect(Collectors.toList());
    }

    public PedidoDTO cambiarEstadoPedido(Long pedidoId, String nuevoEstado) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        try {
            Pedido.EstadoPedido estado = Pedido.EstadoPedido.valueOf(nuevoEstado);
            pedido.setEstado(estado);
            Pedido actualizado = pedidoRepository.save(pedido);
            return pedidoService.convertToDTO(actualizado);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Estado inválido: " + nuevoEstado);
        }
    }

    public EstadisticasDTO getEstadisticasHoy() {
        List<Pedido> pedidosHoy = pedidoRepository.findPedidosDeHoy();

        long pendientes = pedidosHoy.stream()
            .filter(p -> p.getEstado() == Pedido.EstadoPedido.PENDIENTE)
            .count();

        long enPreparacion = pedidosHoy.stream()
            .filter(p -> p.getEstado() == Pedido.EstadoPedido.EN_PREPARACION)
            .count();

        long listos = pedidosHoy.stream()
            .filter(p -> p.getEstado() == Pedido.EstadoPedido.LISTO)
            .count();

        long entregados = pedidosHoy.stream()
            .filter(p -> p.getEstado() == Pedido.EstadoPedido.ENTREGADO)
            .count();

        BigDecimal ingresos = pedidosHoy.stream()
            .filter(p -> p.getEstado() != Pedido.EstadoPedido.CANCELADO)
            .map(Pedido::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return EstadisticasDTO.builder()
            .totalPedidos((long) pedidosHoy.size())
            .pedidosPendientes(pendientes)
            .pedidosEnPreparacion(enPreparacion)
            .pedidosListos(listos)
            .pedidosEntregados(entregados)
            .ingresosTotal(ingresos)
            .build();
    }

    public List<ProductoDTO> getProductosStockBajo() {
        List<Producto> productos = productoRepository.findProductosConStockBajo(10);
        return productos.stream()
            .map(p -> productoService.convertToDTO(p))
            .collect(Collectors.toList());
    }

    public List<ProductoDTO> getProductosAgotados() {
        List<Producto> productos = productoRepository.findProductosAgotados();
        return productos.stream()
            .map(p -> productoService.convertToDTO(p))
            .collect(Collectors.toList());
    }

    public DashboardDTO getDashboard() {
        EstadisticasDTO estadisticas = getEstadisticasHoy();
        List<ProductoDTO> stockBajo = getProductosStockBajo();
        List<ProductoDTO> agotados = getProductosAgotados();
        
        List<PedidoDTO> ultimosPedidos = pedidoRepository.findPedidosDeHoy().stream()
            .limit(5)
            .map(pedido -> pedidoService.convertToDTO(pedido))
            .collect(Collectors.toList());

        return DashboardDTO.builder()
            .pedidosPendientes(estadisticas.getPedidosPendientes())
            .pedidosEnPreparacion(estadisticas.getPedidosEnPreparacion())
            .pedidosListos(estadisticas.getPedidosListos())
            .pedidosEntregados(estadisticas.getPedidosEntregados())
            .totalPedidosHoy(estadisticas.getTotalPedidos())
            .ingresosHoy(estadisticas.getIngresosTotal())
            .productosStockBajo(stockBajo)
            .productosAgotados(agotados)
            .ultimosPedidos(ultimosPedidos)
            .build();
    }
}