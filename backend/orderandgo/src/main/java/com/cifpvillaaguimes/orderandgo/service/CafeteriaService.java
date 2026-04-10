package com.cifpvillaaguimes.orderandgo.service;

import com.cifpvillaaguimes.orderandgo.dto.*;
import com.cifpvillaaguimes.orderandgo.model.Pedido;
import com.cifpvillaaguimes.orderandgo.model.Producto;
import com.cifpvillaaguimes.orderandgo.model.DetallePedido;
import com.cifpvillaaguimes.orderandgo.repository.PedidoRepository;
import com.cifpvillaaguimes.orderandgo.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Service
public class CafeteriaService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final PedidoService pedidoService;
    private final ProductoService productoService;

    public CafeteriaService(PedidoRepository pedidoRepository, ProductoRepository productoRepository,
                            PedidoService pedidoService, ProductoService productoService) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.pedidoService = pedidoService;
        this.productoService = productoService;
    }

    public List<PedidoDTO> getPedidosPendientes() {
        return pedidoRepository.findByEstadoInOrderByFechaPedidoDesc(
            Arrays.asList(Pedido.EstadoPedido.PENDIENTE, Pedido.EstadoPedido.EN_PREPARACION, Pedido.EstadoPedido.LISTO)
            ).stream()
            .map(pedidoService::convertToDTO)
            .toList();
    }

    public List<PedidoDTO> getPedidosListos() {
        return pedidoRepository.findPedidosListosDeHoy().stream()
            .map(pedidoService::convertToDTO)
            .toList();
    }

    public List<PedidoDTO> getPedidosHoy() {
        return pedidoRepository.findPedidosDeHoy().stream()
            .map(pedidoService::convertToDTO)
            .toList();
    }

    @Transactional
    public PedidoDTO cambiarEstadoPedido(Long pedidoId, String nuevoEstado) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        try {
            Pedido.EstadoPedido nuevo = Pedido.EstadoPedido.valueOf(nuevoEstado);
            Pedido.EstadoPedido anterior = pedido.getEstado();

            // Si se cambia a ENTREGADO y antes no estaba entregado, reducir stock
            if (nuevo == Pedido.EstadoPedido.ENTREGADO && anterior != Pedido.EstadoPedido.ENTREGADO) {
                for (DetallePedido detalle : pedido.getDetalles()) {
                    Producto producto = detalle.getProducto();
                    if (producto == null) {
                        throw new IllegalStateException("Producto no encontrado en detalle del pedido");
                    }
                    producto.reducirStock(detalle.getCantidad());
                    productoRepository.save(producto);
                }
            }

            pedido.setEstado(nuevo);
            Pedido actualizado = pedidoRepository.save(pedido);
            return pedidoService.convertToDTO(actualizado);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Estado inválido: " + nuevoEstado);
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
            .map(productoService::convertToDTO)
            .toList();
    }

    public List<ProductoDTO> getProductosAgotados() {
        List<Producto> productos = productoRepository.findProductosAgotados();
        return productos.stream()
            .map(productoService::convertToDTO)
            .toList();
    }

    public DashboardDTO getDashboard() {
        EstadisticasDTO estadisticas = getEstadisticasHoy();
        List<ProductoDTO> stockBajo = getProductosStockBajo();
        List<ProductoDTO> agotados = getProductosAgotados();
        
        List<PedidoDTO> ultimosPedidos = pedidoRepository.findPedidosDeHoy().stream()
            .limit(5)
            .map(pedidoService::convertToDTO)
            .toList();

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