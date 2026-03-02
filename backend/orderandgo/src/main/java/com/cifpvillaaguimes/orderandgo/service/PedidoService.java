package com.cifpvillaaguimes.orderandgo.service;

import com.cifpvillaaguimes.orderandgo.dto.*;
import com.cifpvillaaguimes.orderandgo.model.*;
import com.cifpvillaaguimes.orderandgo.repository.PedidoRepository;
import com.cifpvillaaguimes.orderandgo.repository.ProductoRepository;
import com.cifpvillaaguimes.orderandgo.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional
    public PedidoDTO crearPedido(Long usuarioId, CrearPedidoDTO crearPedidoDTO) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Pedido pedido = Pedido.builder()
            .usuario(usuario)
            .horaRecogida(crearPedidoDTO.getHoraRecogida())
            .estado(Pedido.EstadoPedido.PENDIENTE)
            .observaciones(crearPedidoDTO.getObservaciones())
            .detalles(new ArrayList<>())
            .build();

        BigDecimal total = BigDecimal.ZERO;

        for (CrearPedidoDTO.DetallePedidoDTO detalleDTO : crearPedidoDTO.getProductos()) {
            Producto producto = productoRepository.findById(detalleDTO.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + detalleDTO.getProductoId()));

            if (!producto.estaDisponible()) {
                throw new RuntimeException("Producto no disponible: " + producto.getNombre());
            }

            if (producto.getStockActual() < detalleDTO.getCantidad()) {
                throw new RuntimeException("Stock insuficiente para: " + producto.getNombre());
            }

            producto.reducirStock(detalleDTO.getCantidad());
            productoRepository.save(producto);

            DetallePedido detalle = DetallePedido.builder()
                .pedido(pedido)
                .producto(producto)
                .cantidad(detalleDTO.getCantidad())
                .precioUnitario(producto.getPrecio())
                .build();
            
            detalle.calcularSubtotal();
            total = total.add(detalle.getSubtotal());
            
            pedido.addDetalle(detalle);
        }

        pedido.setTotal(total);
        Pedido pedidoGuardado = pedidoRepository.save(pedido);

        return convertToDTO(pedidoGuardado);
    }

    public List<PedidoDTO> getMisPedidos(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        
        return pedidoRepository.findByUsuarioOrderByFechaPedidoDesc(usuario).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public PedidoDTO getPedidoById(Long id, Long usuarioId) {
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        if (!pedido.getUsuario().getId().equals(usuarioId)) {
            throw new RuntimeException("No tienes permiso para ver este pedido");
        }

        return convertToDTO(pedido);
    }

    @Transactional
    public PedidoDTO cancelarPedido(Long id, Long usuarioId) {
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        if (!pedido.getUsuario().getId().equals(usuarioId)) {
            throw new RuntimeException("No tienes permiso para cancelar este pedido");
        }

        if (!pedido.puedeCancelarse()) {
            throw new RuntimeException("El pedido no puede ser cancelado en su estado actual");
        }

        for (DetallePedido detalle : pedido.getDetalles()) {
            Producto producto = detalle.getProducto();
            producto.aumentarStock(detalle.getCantidad());
            productoRepository.save(producto);
        }

        pedido.setEstado(Pedido.EstadoPedido.CANCELADO);
        Pedido pedidoActualizado = pedidoRepository.save(pedido);

        return convertToDTO(pedidoActualizado);
    }

    public PedidoDTO convertToDTO(Pedido pedido) {
        UsuarioDTO usuarioDTO = UsuarioDTO.builder()
            .id(pedido.getUsuario().getId())
            .nombre(pedido.getUsuario().getNombre())
            .apellidos(pedido.getUsuario().getApellidos())
            .email(pedido.getUsuario().getEmail())
            .nombreCompleto(pedido.getUsuario().getNombreCompleto())
            .build();

        List<DetallePedidoResponseDTO> detallesDTO = pedido.getDetalles().stream()
            .map(detalle -> {
                ProductoDTO productoDTO = ProductoDTO.builder()
                    .id(detalle.getProducto().getId())
                    .nombre(detalle.getProducto().getNombre())
                    .descripcion(detalle.getProducto().getDescripcion())
                    .precio(detalle.getProducto().getPrecio())
                    .imagenUrl(detalle.getProducto().getImagenUrl())
                    .build();

                return DetallePedidoResponseDTO.builder()
                    .id(detalle.getId())
                    .producto(productoDTO)
                    .cantidad(detalle.getCantidad())
                    .precioUnitario(detalle.getPrecioUnitario())
                    .subtotal(detalle.getSubtotal())
                    .build();
            })
            .collect(Collectors.toList());

        return PedidoDTO.builder()
            .id(pedido.getId())
            .usuario(usuarioDTO)
            .fechaPedido(pedido.getFechaPedido())
            .horaRecogida(pedido.getHoraRecogida())
            .estado(pedido.getEstado().name())
            .total(pedido.getTotal())
            .observaciones(pedido.getObservaciones())
            .detalles(detallesDTO)
            .build();
    }
}