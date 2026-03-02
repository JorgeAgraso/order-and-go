package com.cifpvillaaguimes.orderandgo.repository;

import com.cifpvillaaguimes.orderandgo.model.Pedido;
import com.cifpvillaaguimes.orderandgo.model.Pedido.EstadoPedido;
import com.cifpvillaaguimes.orderandgo.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByUsuario(Usuario usuario);
    
    List<Pedido> findByUsuarioOrderByFechaPedidoDesc(Usuario usuario);
    
    List<Pedido> findByEstado(EstadoPedido estado);
    
    List<Pedido> findByEstadoOrderByHoraRecogidaAsc(EstadoPedido estado);
    
    List<Pedido> findByUsuarioAndEstado(Usuario usuario, EstadoPedido estado);
    
    @Query("SELECT p FROM Pedido p WHERE DATE(p.fechaPedido) = :fecha")
    List<Pedido> findByFecha(@Param("fecha") LocalDate fecha);
    
    @Query("SELECT p FROM Pedido p WHERE DATE(p.fechaPedido) = CURRENT_DATE")
    List<Pedido> findPedidosDeHoy();
    
    @Query("SELECT p FROM Pedido p WHERE DATE(p.fechaPedido) = CURRENT_DATE " +
           "AND (p.estado = 'PENDIENTE' OR p.estado = 'EN_PREPARACION') " +
           "ORDER BY p.horaRecogida ASC")
    List<Pedido> findPedidosPendientesDeHoy();
    
    @Query("SELECT p FROM Pedido p WHERE DATE(p.fechaPedido) = CURRENT_DATE " +
           "AND p.estado = 'LISTO' " +
           "ORDER BY p.horaRecogida ASC")
    List<Pedido> findPedidosListosDeHoy();
    
    @Query("SELECT p FROM Pedido p WHERE p.fechaPedido BETWEEN :fechaInicio AND :fechaFin")
    List<Pedido> findByRangoFechas(
        @Param("fechaInicio") LocalDateTime fechaInicio,
        @Param("fechaFin") LocalDateTime fechaFin
    );
    
    long countByEstado(EstadoPedido estado);
    
    long countByUsuario(Usuario usuario);
    
    @Query("SELECT COUNT(p) FROM Pedido p WHERE DATE(p.fechaPedido) = CURRENT_DATE AND p.estado = :estado")
    long countPedidosDeHoyPorEstado(@Param("estado") EstadoPedido estado);
    
    @Query("SELECT COUNT(p) FROM Pedido p WHERE " +
           "YEAR(p.fechaPedido) = YEAR(CURRENT_DATE) AND " +
           "MONTH(p.fechaPedido) = MONTH(CURRENT_DATE)")
    long countPedidosDelMes();
}